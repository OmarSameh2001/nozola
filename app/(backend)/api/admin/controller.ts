import "server-only";

import { NextRequest, NextResponse } from "next/server";
import User from "../user/model";
import Place from "../place/model";
import type { PlaceStatus } from "../place/model";
import Report from "../report/model";
import AuditLog from "../audit/model";
import type { AuditAction } from "../audit/model";
import { connectDB } from "../../_lib/db";
import { verifyAuth } from "../../_middleware/auth";
import { logAudit } from "../../_lib/audit";
import { notify } from "../../_lib/notify";

const VALID_PLACE_STATUSES: PlaceStatus[] = ['pending', 'approved', 'rejected', 'banned'];

const PLACE_STATUS_TO_ACTION: Record<PlaceStatus, AuditAction | null> = {
  pending: null,
  approved: 'place.approve',
  rejected: 'place.reject',
  banned: 'place.ban',
};

const PLACE_STATUS_TO_EVENT = {
  approved: 'place.approved',
  rejected: 'place.rejected',
  banned: 'place.banned',
} as const;

// ------------------------- USERS -------------------------

export async function AdminListUsers(req: NextRequest) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(parseInt(sp.get('page') || '1'), 1);
    const limit = Math.max(parseInt(sp.get('limit') || '20'), 1);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    const status = sp.get('status');
    if (status === 'active' || status === 'banned') filter.status = status;
    const role = sp.get('role');
    if (role === 'user' || role === 'owner' || role === 'admin') filter.type = role;
    const q = sp.get('q');
    if (q) {
      filter.$or = [
        { email: { $regex: q, $options: 'i' } },
        { name: { $regex: q, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      User.find(filter).select('-password').skip(skip).limit(limit).sort({ createdAt: -1 }).exec(),
      User.countDocuments(filter).exec(),
    ]);

    return NextResponse.json(
      { items, total, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin list users error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function AdminSetUserBan(req: NextRequest, userId: string) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const body = await req.json() as { status: 'active' | 'banned'; reason?: string };

    if (body.status !== 'active' && body.status !== 'banned') {
      return NextResponse.json({ error: "status must be 'active' or 'banned'" }, { status: 400 });
    }

    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (user.type === 'admin') {
      return NextResponse.json({ error: 'Cannot ban an admin' }, { status: 400 });
    }

    if (body.status === 'banned') {
      user.status = 'banned';
      user.banReason = body.reason;
      user.bannedAt = new Date();
      user.refreshToken = undefined;
      await user.save();

      // Cascade: ban all approved places owned by this user
      await Place.updateMany(
        { owner: user._id, status: 'approved' },
        {
          $set: {
            status: 'banned',
            statusReason: 'Owner account banned',
            reviewedBy: auth.userId,
            reviewedAt: new Date(),
          },
        }
      );

      await logAudit({
        adminId: auth.userId,
        action: 'user.ban',
        targetType: 'user',
        targetId: user._id.toString(),
        meta: { reason: body.reason },
      });
      await notify(
        { id: user._id.toString(), email: user.email, name: user.name },
        'user.banned',
        { reason: body.reason }
      );
    } else {
      user.status = 'active';
      user.banReason = undefined;
      user.bannedAt = undefined;
      await user.save();

      await logAudit({
        adminId: auth.userId,
        action: 'user.unban',
        targetType: 'user',
        targetId: user._id.toString(),
      });
      await notify(
        { id: user._id.toString(), email: user.email, name: user.name },
        'user.unbanned'
      );
      // Unban does NOT auto-restore venues — admin re-reviews each.
    }

    return NextResponse.json(
      {
        message: `User ${body.status === 'banned' ? 'banned' : 'unbanned'} successfully`,
        user: { id: user._id, status: user.status },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin ban user error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ------------------------- PLACES -------------------------

export async function AdminListPlaces(req: NextRequest) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(parseInt(sp.get('page') || '1'), 1);
    const limit = Math.max(parseInt(sp.get('limit') || '20'), 1);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    const status = sp.get('status');
    if (status && VALID_PLACE_STATUSES.includes(status as PlaceStatus)) {
      filter.status = status;
    }
    const category = sp.get('category');
    if (category) filter.category = category;
    const q = sp.get('q');
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { address: { $regex: q, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Place.find(filter)
        .populate('owner', 'name email status')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      Place.countDocuments(filter).exec(),
    ]);

    return NextResponse.json(
      { items, total, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin list places error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function AdminSetPlaceStatus(req: NextRequest, placeId: string) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const body = await req.json() as { status: PlaceStatus; reason?: string };

    if (!VALID_PLACE_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: `status must be one of: ${VALID_PLACE_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    if ((body.status === 'rejected' || body.status === 'banned') && !body.reason) {
      return NextResponse.json(
        { error: `reason is required when status is '${body.status}'` },
        { status: 400 }
      );
    }

    const place = await Place.findById(placeId).populate('owner', 'email name _id');
    if (!place) return NextResponse.json({ error: 'Place not found' }, { status: 404 });

    const wasBanned = place.status === 'banned';
    place.status = body.status;
    place.statusReason = body.reason;
    place.reviewedBy = auth.userId as unknown as typeof place.reviewedBy;
    place.reviewedAt = new Date();
    await place.save();

    const owner = place.owner as unknown as { _id: { toString(): string }; email: string; name: string } | null;

    // Unban = approved after being banned
    const auditAction =
      wasBanned && body.status === 'approved'
        ? 'place.unban'
        : PLACE_STATUS_TO_ACTION[body.status];
    if (auditAction) {
      await logAudit({
        adminId: auth.userId,
        action: auditAction,
        targetType: 'place',
        targetId: place._id.toString(),
        meta: { reason: body.reason, previousStatus: wasBanned ? 'banned' : undefined },
      });
    }

    if (owner) {
      const notifyEvent =
        wasBanned && body.status === 'approved'
          ? 'place.unbanned'
          : PLACE_STATUS_TO_EVENT[body.status as keyof typeof PLACE_STATUS_TO_EVENT];
      if (notifyEvent) {
        await notify(
          { id: owner._id.toString(), email: owner.email, name: owner.name },
          notifyEvent,
          { placeId: place._id.toString(), placeName: place.name, reason: body.reason }
        );
      }
    }

    return NextResponse.json(
      { message: `Place status set to ${body.status}`, place },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin set place status error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ------------------------- REPORTS -------------------------

export async function AdminListReports(req: NextRequest) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(parseInt(sp.get('page') || '1'), 1);
    const limit = Math.max(parseInt(sp.get('limit') || '20'), 1);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    const status = sp.get('status');
    if (status === 'open' || status === 'resolved' || status === 'dismissed') {
      filter.status = status;
    }

    const [items, total] = await Promise.all([
      Report.find(filter)
        .populate('place', 'name category status')
        .populate('reporter', 'name email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      Report.countDocuments(filter).exec(),
    ]);

    return NextResponse.json(
      { items, total, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin list reports error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function AdminResolveReport(req: NextRequest, reportId: string) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const body = await req.json() as {
      status: 'resolved' | 'dismissed';
      note?: string;
    };

    if (body.status !== 'resolved' && body.status !== 'dismissed') {
      return NextResponse.json(
        { error: "status must be 'resolved' or 'dismissed'" },
        { status: 400 }
      );
    }

    const report = await Report.findById(reportId);
    if (!report) return NextResponse.json({ error: 'Report not found' }, { status: 404 });

    report.status = body.status;
    report.resolvedBy = auth.userId as unknown as typeof report.resolvedBy;
    report.resolvedAt = new Date();
    report.resolutionNote = body.note;
    await report.save();

    await logAudit({
      adminId: auth.userId,
      action: body.status === 'resolved' ? 'report.resolve' : 'report.dismiss',
      targetType: 'report',
      targetId: report._id.toString(),
      meta: { note: body.note, placeId: report.place.toString() },
    });

    return NextResponse.json({ message: `Report ${body.status}`, report }, { status: 200 });
  } catch (error) {
    console.error('Admin resolve report error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ------------------------- AUDIT LOG -------------------------

export async function AdminListAudit(req: NextRequest) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(parseInt(sp.get('page') || '1'), 1);
    const limit = Math.max(parseInt(sp.get('limit') || '50'), 1);
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    const action = sp.get('action');
    if (action) filter.action = action;
    const targetType = sp.get('targetType');
    if (targetType) filter.targetType = targetType;
    const targetId = sp.get('targetId');
    if (targetId) filter.targetId = targetId;

    const [items, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('admin', 'name email')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      AuditLog.countDocuments(filter).exec(),
    ]);

    return NextResponse.json(
      { items, total, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin list audit error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// ------------------------- STATS -------------------------

export async function AdminStats(req: NextRequest) {
  const auth = verifyAuth(req, ['admin']);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();

    const [
      totalUsers,
      activeUsers,
      bannedUsers,
      owners,
      pendingPlaces,
      approvedPlaces,
      rejectedPlaces,
      bannedPlaces,
      openReports,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'banned' }),
      User.countDocuments({ type: 'owner' }),
      Place.countDocuments({ status: 'pending' }),
      Place.countDocuments({ status: 'approved' }),
      Place.countDocuments({ status: 'rejected' }),
      Place.countDocuments({ status: 'banned' }),
      Report.countDocuments({ status: 'open' }),
    ]);

    return NextResponse.json(
      {
        users: { total: totalUsers, active: activeUsers, banned: bannedUsers, owners },
        places: {
          pending: pendingPlaces,
          approved: approvedPlaces,
          rejected: rejectedPlaces,
          banned: bannedPlaces,
          total: pendingPlaces + approvedPlaces + rejectedPlaces + bannedPlaces,
        },
        reports: { open: openReports },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
