import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPLACE extends Document {
  name: string;
  logoUrl?: string;
  description?: string;
  address?: string;
  location?: string;
  images?: string[];
  tags?: string[];
  embbeddings?: number[][];
  createdAt: Date;
  updatedAt: Date;
}

const placeSchema = new Schema<IPLACE>(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
    },
    logoUrl: { type: String },
    description: { type: String },
    address: { type: String, default: '' },
    location: { type: String, default: '' },
    images: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    embbeddings: { type: [[Number]], default: [] },
  },
  { timestamps: true }
);

const Place: Model<IPLACE> =
  mongoose.models.Place || mongoose.model<IPLACE>('Place', placeSchema);

export default Place;