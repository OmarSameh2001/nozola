import "server-only";

import { NextRequest, NextResponse } from "next/server";
import Cloudinary from "../../../_lib/cloudinary";
import Place from "../model";
import { connectDB } from "../../../_lib/db";

export async function PatchPlace(req: NextRequest) {
  try {
    await connectDB();
    const id = req.nextUrl.basePath.split("/").pop();
    if (!id) {
      return NextResponse.json({ error: "No id provided" }, { status: 400 });
    }

    const placeItem = await Place.findById(id);
    if (!placeItem) {
      return NextResponse.json(
        { error: "Place not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    if (body.name) placeItem.name = body.name;
    // if (body.logo) placeItem.logoUrl = (await Cloudinary.upload(body.logo))[0];
    if (body.description) placeItem.description = body.description;
    if (body.address) placeItem.address = body.address;
    // if (body.images)
    //   placeItem.images = await Cloudinary.uploadMultiple(body.images);
    if (body.tags) placeItem.tags = body.tags;
    if (body.location) placeItem.location = body.location;
    if (body.embbeddings) placeItem.embbeddings = body.embbeddings;

    await placeItem.save();
    return NextResponse.json(
      { message: "place updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating place:", error);
    return NextResponse.json(
      { message: "Error updating place", error: error },
      { status: 500 }
    );
  }
}
export async function UpdateImage(req: NextRequest) {
  try {
    await connectDB();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "No id provided" }, { status: 400 });
    }

    const placeItem = await Place.findById(id);
    if (!placeItem) {
      return NextResponse.json(
        { error: "Place not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    
    if (!placeItem.images) placeItem.images = [];

    if (body.addLogo instanceof File) {
      placeItem.logoUrl = (await Cloudinary.upload(body.addLogo))[0];
    } else if (isValidUrl(body.addLogo)) {
      placeItem.logoUrl = body.addLogo;
    }

    if (body.addImage instanceof File) {
      placeItem.images.push((await Cloudinary.upload(body.addImage))[0]);
    } else if (isValidUrl(body.addImage)) {
      placeItem.images.push(body.addImage);
    }

    if (isValidUrl(body.deleteImage)) {
      placeItem.images = placeItem.images.filter(
        (img) => img !== body.deleteImage
      );
    }

    function isValidUrl(url: string) {
      try {
        new URL(url);
        return true;
      } catch (_) {
        return false;
      }
    }

    await placeItem.save();
    return NextResponse.json(
      { message: "Place image updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating place image:", error);
    return NextResponse.json(
      { message: "Error updating place image", error: error },
      { status: 500 }
    );
  }
}
export async function DeletePlace(req: NextRequest) {
  try {
    await connectDB();
    const id = req.nextUrl.basePath.split("/").pop();
    if (!id) {
      return NextResponse.json({ error: "No id provided" }, { status: 400 });
    }

    const placeItem = await Place.findByIdAndDelete(id);
    if (!placeItem) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Place deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting place:", error);
    return NextResponse.json(
      { message: "Error deleting place", error: error },
      { status: 500 }
    );
  }
}
