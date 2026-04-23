import "server-only";

import { NextRequest, NextResponse } from "next/server";
import Cloudinary from "../../_lib/cloudinary";
import Place from "./model";
import type { PlaceCategory, IWorkingHours, IPriceItem } from "./model";
import { connectDB } from "../../_lib/db";
import { verifyAuth } from "../../_middleware/auth";
import { verifyActiveAuth } from "../../_middleware/activeUser";
import { buildOpenNowFilter } from "../../_lib/hours";

const VALID_CATEGORIES: PlaceCategory[] = ['gaming', 'sports', 'cinema', 'cafe', 'other'];
const MAX_VENUES_PER_OWNER = parseInt(process.env.MAX_VENUES_PER_OWNER || '10', 10);

function parseJsonField<T>(raw: FormDataEntryValue | null): T | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

function parseCoordinates(lngRaw: string | null, latRaw: string | null): [number, number] | undefined {
  if (!lngRaw || !latRaw) return undefined;
  const lng = parseFloat(lngRaw);
  const lat = parseFloat(latRaw);
  if (Number.isNaN(lng) || Number.isNaN(lat)) return undefined;
  return [lng, lat];
}

export async function AddNewPlace(req: NextRequest) {
  try {
    const auth = await verifyActiveAuth(req, ['owner', 'admin']);
    if (!auth.ok) return auth.response;

    await connectDB();

    if (auth.userType !== 'admin') {
      const count = await Place.countDocuments({
        owner: auth.userId,
        status: { $ne: 'rejected' },
      });
      if (count >= MAX_VENUES_PER_OWNER) {
        return NextResponse.json(
          { error: `You have reached the limit of ${MAX_VENUES_PER_OWNER} venues. Contact support to increase.` },
          { status: 403 }
        );
      }
    }

    const body = await req.formData();

    const name = body.get("name") as string | null;
    const category = body.get("category") as string | null;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!category || !VALID_CATEGORIES.includes(category as PlaceCategory)) {
      return NextResponse.json(
        { error: `Category must be one of: ${VALID_CATEGORIES.join(", ")}` },
        { status: 400 }
      );
    }

    const logo = body.get("logo") as File | null;
    const logoUrl = logo && logo.size > 0
      ? (await Cloudinary.uploadMultiple([logo]))[0]
      : undefined;

    const images = body.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
    const imagesLinks = body.getAll("imagesLinks").filter((s): s is string => typeof s === "string");
    const imagesUrls = images.length ? await Cloudinary.uploadMultiple(images) : [];
    imagesUrls.push(...imagesLinks);

    const coords = parseCoordinates(
      body.get("lng") as string | null,
      body.get("lat") as string | null
    );

    const placeItem = {
      owner: auth.userId,
      name,
      category: category as PlaceCategory,
      logoUrl,
      description: (body.get("description") as string) || undefined,
      address: (body.get("address") as string) || "",
      phone: (body.get("phone") as string) || undefined,
      website: (body.get("website") as string) || undefined,
      location: coords ? { type: "Point" as const, coordinates: coords } : undefined,
      workingHours: parseJsonField<IWorkingHours>(body.get("workingHours")),
      prices: parseJsonField<IPriceItem[]>(body.get("prices")) ?? [],
      tags: body.getAll("tags").filter((t): t is string => typeof t === "string"),
      images: imagesUrls,
    };

    const created = await Place.create(placeItem);

    return NextResponse.json(
      { message: "Place added successfully", place: created },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding place:", error);
    return NextResponse.json(
      { message: "Error adding place", error: String(error) },
      { status: 500 }
    );
  }
}

export async function GetPlaces(req: NextRequest) {
  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;

    const page = Math.max(parseInt(sp.get("page") || "1"), 1);
    const limit = Math.max(parseInt(sp.get("limit") || "10"), 1);
    const skip = (page - 1) * limit;

    const category = sp.get("category");
    const q = sp.get("q");
    const coords = parseCoordinates(sp.get("lng"), sp.get("lat"));
    const radiusKm = parseFloat(sp.get("radius") || "10");
    const openNow = sp.get('openNow') === 'true';
    const tz = sp.get('tz') || 'Africa/Cairo';

    const filter: Record<string, unknown> = { status: 'approved' };
    if (category && VALID_CATEGORIES.includes(category as PlaceCategory)) {
      filter.category = category;
    }
    if (coords) {
      filter.location = {
        $near: {
          $geometry: { type: "Point", coordinates: coords },
          $maxDistance: radiusKm * 1000,
        },
      };
    }

    // Combine q + openNow clauses without clobbering each other.
    const andClauses: Record<string, unknown>[] = [];
    if (q) {
      andClauses.push({
        $or: [
          { name: { $regex: q, $options: "i" } },
          { description: { $regex: q, $options: "i" } },
          { tags: { $regex: q, $options: "i" } },
        ],
      });
    }
    if (openNow) {
      const openFilter = buildOpenNowFilter(tz);
      if (openFilter) andClauses.push(openFilter);
    }
    if (andClauses.length) filter.$and = andClauses;

    const [items, total] = await Promise.all([
      Place.find(filter).skip(skip).limit(limit).exec(),
      Place.countDocuments(filter).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);
    return NextResponse.json(
      { items, totalPages, hasNextPage: page < totalPages },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error getting places:", error);
    return NextResponse.json(
      { message: "Error getting places", error: String(error) },
      { status: 500 }
    );
  }
}

export async function GetMyPlaces(req: NextRequest) {
  try {
    const auth = verifyAuth(req, ['owner', 'admin']);
    if (!auth.ok) return auth.response;

    await connectDB();
    const items = await Place.find({ owner: auth.userId }).sort({ createdAt: -1 }).exec();
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error("Error getting my places:", error);
    return NextResponse.json(
      { message: "Error getting my places", error: String(error) },
      { status: 500 }
    );
  }
}
