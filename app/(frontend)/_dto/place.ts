export type PlaceCategory = "gaming" | "sports" | "cinema" | "cafe" | "other";
export type PlaceStatus = "pending" | "approved" | "rejected" | "banned";

export interface DayHours {
  open: string;
  close: string;
  closed?: boolean;
}

export interface WorkingHours {
  mon?: DayHours;
  tue?: DayHours;
  wed?: DayHours;
  thu?: DayHours;
  fri?: DayHours;
  sat?: DayHours;
  sun?: DayHours;
}

export const DAY_KEYS: (keyof WorkingHours)[] = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
];

export const DAY_LABEL: Record<keyof WorkingHours, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export interface PriceItem {
  label: string;
  amount: number;
  currency: string;
  unit?: string;
}

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface PlaceOwnerRef {
  _id: string;
  name?: string;
  email?: string;
  status?: "active" | "banned";
}

export interface Place {
  _id: string;
  owner: string | PlaceOwnerRef;
  name: string;
  category: PlaceCategory;
  status: PlaceStatus;
  statusReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  logoUrl?: string;
  description?: string;
  address?: string;
  location?: GeoPoint;
  phone?: string;
  website?: string;
  workingHours?: WorkingHours;
  prices?: PriceItem[];
  images?: string[];
  tags?: string[];
  rating: { avg: number; count: number };
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlaceFormData {
  name: string;
  category: PlaceCategory;
  description?: string;
  address?: string;
  phone?: string;
  website?: string;
  lng?: number;
  lat?: number;
  workingHours?: WorkingHours;
  prices?: PriceItem[];
  tags?: string[];
  logo?: File | null;
  images?: File[];
  imagesLinks?: string[];
}

export interface UpdatePlaceDto {
  name?: string;
  category?: PlaceCategory;
  description?: string;
  address?: string;
  phone?: string;
  website?: string;
  tags?: string[];
  lng?: number;
  lat?: number;
  workingHours?: WorkingHours;
  prices?: PriceItem[];
}

export interface UpdatePlaceImageDto {
  addLogo?: File | string;
  addImage?: File | string;
  deleteImage?: string;
}

export interface PlaceListQuery {
  page?: number;
  limit?: number;
  category?: PlaceCategory;
  q?: string;
  lng?: number;
  lat?: number;
  radius?: number;
  openNow?: boolean;
  tz?: string;
}

export const CATEGORY_LABEL: Record<PlaceCategory, string> = {
  gaming: "Gaming",
  sports: "Sports",
  cinema: "Cinema",
  cafe: "Cafe",
  other: "Other",
};
