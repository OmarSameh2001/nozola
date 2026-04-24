import { Paginated } from "../_dto/common";
import {
  CreatePlaceFormData,
  Place,
  PlaceListQuery,
  UpdatePlaceDto,
  UpdatePlaceImageDto,
} from "../_dto/place";
import { serverFetch } from "./fetcher";
import { axiosInstance } from "./axios";

export const fetchPlaces = (query: PlaceListQuery = {}) =>
  serverFetch<Paginated<Place>>("/place", {
    query: {
      page: query.page,
      limit: query.limit,
      category: query.category,
      q: query.q,
      lng: query.lng,
      lat: query.lat,
      radius: query.radius,
      openNow: query.openNow,
      tz: query.tz,
    },
    revalidate: 60,
    tags: ["places"],
  });

export const fetchPlace = (id: string) =>
  serverFetch<{ place: Place }>(`/place/${id}`, {
    revalidate: 60,
    tags: ["place"],
  });

export const fetchMyPlaces = (token: string) =>
  serverFetch<{ items: Place[] }>("/place/my", {
    revalidate: 0,
    tags: ["my-places"],
    headers: { Authorization: `Bearer ${token}` },
  });

export const createPlace = async (data: CreatePlaceFormData) => {
  const fd = new FormData();
  fd.append("name", data.name);
  fd.append("category", data.category);
  if (data.description) fd.append("description", data.description);
  if (data.address) fd.append("address", data.address);
  if (data.phone) fd.append("phone", data.phone);
  if (data.website) fd.append("website", data.website);
  if (data.lng !== undefined) fd.append("lng", String(data.lng));
  if (data.lat !== undefined) fd.append("lat", String(data.lat));
  if (data.workingHours) fd.append("workingHours", JSON.stringify(data.workingHours));
  if (data.prices) fd.append("prices", JSON.stringify(data.prices));
  data.tags?.forEach((t) => fd.append("tags", t));
  if (data.logo) fd.append("logo", data.logo);
  data.images?.forEach((f) => fd.append("images", f));
  data.imagesLinks?.forEach((u) => fd.append("imagesLinks", u));

  const { data: res } = await axiosInstance.post<{ message: string; place: Place }>(
    "/place",
    fd,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res;
};

export const updatePlace = async (id: string, data: UpdatePlaceDto) => {
  const { data: res } = await axiosInstance.patch<{ message: string; place: Place }>(
    `/place/${id}`,
    data,
  );
  return res;
};

export const deletePlace = async (id: string) => {
  const { data } = await axiosInstance.delete<{ message: string }>(`/place/${id}`);
  return data;
};

export const updatePlaceImage = async (id: string, data: UpdatePlaceImageDto) => {
  const fd = new FormData();
  if (data.addLogo instanceof File) fd.append("addLogo", data.addLogo);
  else if (typeof data.addLogo === "string") fd.append("addLogo", data.addLogo);
  if (data.addImage instanceof File) fd.append("addImage", data.addImage);
  else if (typeof data.addImage === "string") fd.append("addImage", data.addImage);
  if (data.deleteImage) fd.append("deleteImage", data.deleteImage);

  const { data: res } = await axiosInstance.patch<{ message: string; place: Place }>(
    `/place/${id}/images`,
    fd,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return res;
};
