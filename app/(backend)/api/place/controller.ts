import "server-only";

import { NextRequest, NextResponse } from "next/server";
import Cloudinary from "../../_lib/cloudinary";
import Place from "./model";
import { connectDB } from "../../_lib/db";
import { paginateDocuments } from "../../_lib/pagination";

export async function AddNewPlace(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.formData();
    // Logic to add menu item to the database
    const logo = body.get("logo") as File;
    const logoUrl = logo ? [await Cloudinary.uploadMultiple([logo])] : [];

    const images = body.getAll("images") as File[];
    const imagesLinks = body.getAll("imagesLinks") as string[];
    const imagesUrls = images.length
      ? await Cloudinary.uploadMultiple(images)
      : [];

    console.log("Uploaded image URLs:", imagesUrls);
    imagesUrls.push(...imagesLinks);
    if (imagesLinks.length > 0) console.log("All image URLs:", imagesUrls);
    const placeItem = {
      name: body.get("name") as string,
      logoUrl: logoUrl[0],
      description: body.get("description") as string,
      adresses: body.getAll("adresses") as string[],
      images: imagesUrls,
      tags: body.getAll("tags") as string[],
      location: body.get("location") as string,
      // embbeddings: body.getAll("embbeddings") as number[][],
    };

    const mongoPlaceItem = new Place(placeItem);
    await mongoPlaceItem.save();

    console.log("Place saved:", mongoPlaceItem);

    return NextResponse.json(
      { message: "Place added successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error adding place:", error);
    return NextResponse.json(
      { message: "Error adding place", error: error },
      { status: 500 }
    );
  }
}

export async function GetPlaces(req: NextRequest) {
  try {
    await connectDB();
    const { items, totalPages, hasNextPage } = await paginateDocuments(
      Place,
      parseInt(req.nextUrl.searchParams.get("page") || "1"),
      parseInt(req.nextUrl.searchParams.get("limit") || "10")
    );

    return NextResponse.json(
      {
        items,
        totalPages,
        hasNextPage,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error getting places:", error);
    return NextResponse.json(
      { message: "Error getting places", error: error },
      { status: 500 }
    );
  }
}
