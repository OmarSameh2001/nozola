import { Paginated } from "../_dto/common";
import { CreateReviewDto, Review, UpdateReviewDto } from "../_dto/review";
import { axiosInstance } from "./axios";
import { serverFetch } from "./fetcher";

export const fetchReviews = (placeId: string, page = 1, limit = 10) =>
  serverFetch<Paginated<Review>>(`/place/${placeId}/reviews`, {
    query: { page, limit },
    revalidate: 30,
    tags: ["reviews"],
  });

export const createReview = async (placeId: string, dto: CreateReviewDto) => {
  const { data } = await axiosInstance.post<{ message: string; review: Review }>(
    `/place/${placeId}/reviews`,
    dto,
  );
  return data;
};

export const updateReview = async (id: string, dto: UpdateReviewDto) => {
  const { data } = await axiosInstance.patch<{ message: string; review: Review }>(
    `/review/${id}`,
    dto,
  );
  return data;
};

export const deleteReview = async (id: string) => {
  const { data } = await axiosInstance.delete<{ message: string }>(`/review/${id}`);
  return data;
};
