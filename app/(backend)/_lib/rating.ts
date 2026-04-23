import "server-only";
import { Types } from 'mongoose';
import Review from '../api/review/model';
import Place from '../api/place/model';

export async function recomputePlaceRating(placeId: string) {
  const result = await Review.aggregate<{ _id: null; avg: number; count: number }>([
    { $match: { place: new Types.ObjectId(placeId) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const { avg, count } = result[0] ?? { avg: 0, count: 0 };
  await Place.findByIdAndUpdate(placeId, {
    rating: { avg: Math.round(avg * 10) / 10, count },
  });
}
