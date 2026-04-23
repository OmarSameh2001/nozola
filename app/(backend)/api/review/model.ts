import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IReview extends Document {
  place: Types.ObjectId;
  user: Types.ObjectId;
  rating: number;
  text?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    place: { type: Schema.Types.ObjectId, ref: 'Place', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, maxlength: 2000 },
  },
  { timestamps: true }
);

// One review per user per place
reviewSchema.index({ place: 1, user: 1 }, { unique: true });

const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', reviewSchema);

export default Review;
