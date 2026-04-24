import { Paginated } from "../_dto/common";
import { Place } from "../_dto/place";
import { axiosInstance } from "./axios";

export type FavoriteItem = Pick<
  Place,
  "_id" | "name" | "category" | "logoUrl" | "images" | "address" | "location" | "rating" | "createdAt"
>;

export const fetchFavorites = async (page = 1, limit = 20) => {
  const { data } = await axiosInstance.get<Paginated<FavoriteItem>>(
    `/user/favorites?page=${page}&limit=${limit}`,
  );
  return data;
};

export const addFavorite = async (placeId: string) => {
  const { data } = await axiosInstance.post<{ message: string }>(
    `/user/favorites/${placeId}`,
  );
  return data;
};

export const removeFavorite = async (placeId: string) => {
  const { data } = await axiosInstance.delete<{ message: string }>(
    `/user/favorites/${placeId}`,
  );
  return data;
};
