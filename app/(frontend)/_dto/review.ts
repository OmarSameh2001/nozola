export interface ReviewUserRef {
  _id: string;
  name: string;
}

export interface Review {
  _id: string;
  place: string;
  user: ReviewUserRef | string;
  rating: number;
  text?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewDto {
  rating: number;
  text?: string;
}

export interface UpdateReviewDto {
  rating?: number;
  text?: string;
}
