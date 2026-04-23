import "server-only";

import { NextRequest, NextResponse } from "next/server";
import Cloudinary from "../../../_lib/cloudinary";
import Place from "../model";
import type { PlaceCategory, IWorkingHours, IPriceItem, IPLACE } from "../model";
import { connectDB } from "../../../_lib/db";
import { verifyAuth, VerifiedAuth } from "../../../_middleware/auth";

const VALID_CATEGORIES: PlaceCategory[] = ['gaming', 'sports', 'cinema', 'cafe', 'other'];

function isValidUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function canEdit(place: IPLACE, auth: VerifiedAuth): boolean {
  if (auth.userType === 'admin') return true;
  return place.owner.toString() === auth.userId;
}

export async function PatchPlace(req: NextRequest, id: string) {
  try {
    const auth = verifyAuth(req, ['owner', 'admin']);
    if (!auth.ok) return auth.response;

    await connectDB();
    if (!id) {
      return NextResponse.json({ error: "No id provided" }, { status: 400 });
    }

    const placeItem = await Place.findById(id);
    if (!placeItem) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    if (!canEdit(placeItem, auth)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json() as {
      name?: string;
      category?: PlaceCategory;
      description?: string;
      address?: string;
      phone?: string;
      website?: string;
      tags?: string[];
      lng?: number;
      lat?: number;
      workingHours?: IWorkingHours;
      prices?: IPriceItem[];
      embbeddings?: number[][];
    };

    if (body.name) placeItem.name = body.name;
    if (body.category && VALID_CATEGORIES.includes(body.category)) {
      placeItem.category = body.category;
    }
    if (body.description !== undefined) placeItem.description = body.description;
    if (body.address !== undefined) placeItem.address = body.address;
    if (body.phone !== undefined) placeItem.phone = body.phone;
    if (body.website !== undefined) placeItem.website = body.website;
    if (body.tags) placeItem.tags = body.tags;
    if (body.workingHours) placeItem.workingHours = body.workingHours;
    if (body.prices) placeItem.prices = body.prices;
    if (body.embbeddings) placeItem.embbeddings = body.embbeddings;
    if (typeof body.lng === "number" && typeof body.lat === "number") {
      placeItem.location = { type: "Point", coordinates: [body.lng, body.lat] };
    }

    await placeItem.save();
    return NextResponse.json(
      { message: "Place updated successfully", place: placeItem },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating place:", error);
    return NextResponse.json(
      { message: "Error updating place", error: String(error) },
      { status: 500 }
    );
  }
}

export async function UpdateImage(req: NextRequest, id: string) {
  try {
    const auth = verifyAuth(req, ['owner', 'admin']);
    if (!auth.ok) return auth.response;

    await connectDB();
    if (!id) {
      return NextResponse.json({ error: "No id provided" }, { status: 400 });
    }

    const placeItem = await Place.findById(id);
    if (!placeItem) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    if (!canEdit(placeItem, auth)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.formData();
    if (!placeItem.images) placeItem.images = [];

    const addLogo = body.get("addLogo");
    if (addLogo instanceof File && addLogo.size > 0) {
      placeItem.logoUrl = (await Cloudinary.upload(addLogo))[0];
    } else if (isValidUrl(addLogo)) {
      placeItem.logoUrl = addLogo;
    }

    const addImage = body.get("addImage");
    if (addImage instanceof File && addImage.size > 0) {
      placeItem.images.push((await Cloudinary.upload(addImage))[0]);
    } else if (isValidUrl(addImage)) {
      placeItem.images.push(addImage);
    }

    const deleteImage = body.get("deleteImage");
    if (isValidUrl(deleteImage)) {
      placeItem.images = placeItem.images.filter((img) => img !== deleteImage);
    }

    await placeItem.save();
    return NextResponse.json(
      { message: "Place image updated successfully", place: placeItem },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating place image:", error);
    return NextResponse.json(
      { message: "Error updating place image", error: String(error) },
      { status: 500 }
    );
  }
}

export async function DeletePlace(req: NextRequest, id: string) {
  try {
    const auth = verifyAuth(req, ['owner', 'admin']);
    if (!auth.ok) return auth.response;

    await connectDB();
    if (!id) {
      return NextResponse.json({ error: "No id provided" }, { status: 400 });
    }

    const placeItem = await Place.findById(id);
    if (!placeItem) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    if (!canEdit(placeItem, auth)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await placeItem.deleteOne();
    return NextResponse.json(
      { message: "Place deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting place:", error);
    return NextResponse.json(
      { message: "Error deleting place", error: String(error) },
      { status: 500 }
    );
  }
}

export async function GetPlaceById(req: NextRequest, id: string) {
  try {
    await connectDB();
    const place = await Place.findById(id).populate('owner', 'name email');
    if (!place) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    if (place.status !== 'approved') {
      const auth = verifyAuth(req);
      const isAdmin = auth.ok && auth.userType === 'admin';
      const isOwner = auth.ok && place.owner && (place.owner as unknown as { _id: { toString(): string } })._id.toString() === auth.userId;
      if (!isAdmin && !isOwner) {
        return NextResponse.json({ error: "Place not found" }, { status: 404 });
      }
    }

    return NextResponse.json({ place }, { status: 200 });
  } catch (error) {
    console.error("Error getting place:", error);
    return NextResponse.json(
      { message: "Error getting place", error: String(error) },
      { status: 500 }
    );
  }
}
