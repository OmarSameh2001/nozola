import "server-only";
import { NextRequest, NextResponse } from "next/server";
import Review from "./model";
import Place from "../place/model";
import { connectDB } from "../../_lib/db";
import { verifyAuth } from "../../_middleware/auth";
import { verifyActiveAuth } from "../../_middleware/activeUser";
import { recomputePlaceRating } from "../../_lib/rating";

// Public — list reviews for a place
export async function ListReviews(req: NextRequest, placeId: string) {
  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(parseInt(sp.get('page') || '1'), 1);
    const limit = Math.max(parseInt(sp.get('limit') || '10'), 1);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Review.find({ place: placeId })
        .populate('user', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Review.countDocuments({ place: placeId }).exec(),
    ]);

    return NextResponse.json(
      { items, total, totalPages: Math.ceil(total / limit), hasNextPage: page * limit < total },
      { status: 200 }
    );
  } catch (error) {
    console.error('List reviews error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Create review
export async function CreateReview(req: NextRequest, placeId: string) {
  const auth = await verifyActiveAuth(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const body = await req.json() as { rating?: number; text?: string };
    const rating = Number(body.rating);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'rating must be an integer 1-5' },
        { status: 400 }
      );
    }

    const place = await Place.findById(placeId);
    if (!place) return NextResponse.json({ error: 'Place not found' }, { status: 404 });
    if (place.status !== 'approved') {
      return NextResponse.json({ error: 'Cannot review a non-approved place' }, { status: 400 });
    }
    if (place.owner.toString() === auth.userId) {
      return NextResponse.json({ error: 'Cannot review your own place' }, { status: 400 });
    }

    try {
      const review = await Review.create({
        place: placeId,
        user: auth.userId,
        rating,
        text: body.text?.trim() || undefined,
      });
      await recomputePlaceRating(placeId);
      return NextResponse.json({ message: 'Review created', review }, { status: 201 });
    } catch (err) {
      if ((err as { code?: number }).code === 11000) {
        return NextResponse.json(
          { error: 'You have already reviewed this place — use PATCH to update.' },
          { status: 409 }
        );
      }
      throw err;
    }
  } catch (error) {
    console.error('Create review error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Update own review
export async function UpdateReview(req: NextRequest, reviewId: string) {
  const auth = await verifyActiveAuth(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const review = await Review.findById(reviewId);
    if (!review) return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    if (review.user.toString() !== auth.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json() as { rating?: number; text?: string };
    if (body.rating !== undefined) {
      const rating = Number(body.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return NextResponse.json({ error: 'rating must be 1-5' }, { status: 400 });
      }
      review.rating = rating;
    }
    if (body.text !== undefined) review.text = body.text.trim() || undefined;

    await review.save();
    await recomputePlaceRating(review.place.toString());

    return NextResponse.json({ message: 'Review updated', review }, { status: 200 });
  } catch (error) {
    console.error('Update review error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Delete review (own or admin)
export async function DeleteReview(req: NextRequest, reviewId: string) {
  const auth = verifyAuth(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const review = await Review.findById(reviewId);
    if (!review) return NextResponse.json({ error: 'Review not found' }, { status: 404 });

    const isAdmin = auth.userType === 'admin';
    const isOwner = review.user.toString() === auth.userId;
    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const placeId = review.place.toString();
    await review.deleteOne();
    await recomputePlaceRating(placeId);

    return NextResponse.json({ message: 'Review deleted' }, { status: 200 });
  } catch (error) {
    console.error('Delete review error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
