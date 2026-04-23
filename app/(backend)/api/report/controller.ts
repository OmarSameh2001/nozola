import "server-only";
import { NextRequest, NextResponse } from "next/server";
import Report from "./model";
import Place from "../place/model";
import { connectDB } from "../../_lib/db";
import { verifyActiveAuth } from "../../_middleware/activeUser";

export async function CreateReport(req: NextRequest, placeId: string) {
  const auth = await verifyActiveAuth(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const body = await req.json() as { reason?: string; details?: string };
    if (!body.reason || !body.reason.trim()) {
      return NextResponse.json({ error: 'reason is required' }, { status: 400 });
    }

    const place = await Place.findById(placeId);
    if (!place) return NextResponse.json({ error: 'Place not found' }, { status: 404 });

    const existing = await Report.findOne({
      place: placeId,
      reporter: auth.userId,
      status: 'open',
    });
    if (existing) {
      return NextResponse.json(
        { error: 'You already have an open report for this place', report: existing },
        { status: 409 }
      );
    }

    const report = await Report.create({
      place: placeId,
      reporter: auth.userId,
      reason: body.reason.trim(),
      details: body.details?.trim(),
    });

    return NextResponse.json({ message: 'Report submitted', report }, { status: 201 });
  } catch (error) {
    console.error('Create report error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
