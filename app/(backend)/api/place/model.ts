import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type PlaceCategory = 'gaming' | 'sports' | 'cinema' | 'cafe' | 'other';

export interface IDayHours {
  open: string;
  close: string;
  closed?: boolean;
}

export interface IWorkingHours {
  mon?: IDayHours;
  tue?: IDayHours;
  wed?: IDayHours;
  thu?: IDayHours;
  fri?: IDayHours;
  sat?: IDayHours;
  sun?: IDayHours;
}

export interface IPriceItem {
  label: string;
  amount: number;
  currency: string;
  unit?: string;
}

export interface IGeoPoint {
  type: 'Point';
  coordinates: [number, number];
}

export type PlaceStatus = 'pending' | 'approved' | 'rejected' | 'banned';

export interface IPLACE extends Document {
  owner: Types.ObjectId;
  name: string;
  category: PlaceCategory;
  status: PlaceStatus;
  statusReason?: string;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  logoUrl?: string;
  description?: string;
  address?: string;
  location?: IGeoPoint;
  phone?: string;
  website?: string;
  workingHours?: IWorkingHours;
  prices?: IPriceItem[];
  images?: string[];
  tags?: string[];
  embbeddings?: number[][];
  rating: { avg: number; count: number };
  createdAt: Date;
  updatedAt: Date;
}

const dayHoursSchema = new Schema<IDayHours>(
  {
    open: { type: String, default: '' },
    close: { type: String, default: '' },
    closed: { type: Boolean, default: false },
  },
  { _id: false }
);

const priceItemSchema = new Schema<IPriceItem>(
  {
    label: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'EGP' },
    unit: { type: String },
  },
  { _id: false }
);

const placeSchema = new Schema<IPLACE>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Place must have an owner'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a name'],
    },
    category: {
      type: String,
      enum: ['gaming', 'sports', 'cinema', 'cafe', 'other'],
      required: [true, 'Please provide a category'],
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'banned'],
      default: 'pending',
      index: true,
    },
    statusReason: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    logoUrl: { type: String },
    description: { type: String },
    address: { type: String, default: '' },
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
      },
    },
    phone: { type: String },
    website: { type: String },
    workingHours: {
      mon: dayHoursSchema,
      tue: dayHoursSchema,
      wed: dayHoursSchema,
      thu: dayHoursSchema,
      fri: dayHoursSchema,
      sat: dayHoursSchema,
      sun: dayHoursSchema,
    },
    prices: { type: [priceItemSchema], default: [] },
    images: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    embbeddings: { type: [[Number]], default: [] },
    rating: {
      avg: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

placeSchema.index({ location: '2dsphere' });

const Place: Model<IPLACE> =
  mongoose.models.Place || mongoose.model<IPLACE>('Place', placeSchema);

export default Place;
