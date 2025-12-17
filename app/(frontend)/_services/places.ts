import { intialPlace, place, placeImage } from "../_dto/place";
import { axiosAuth } from "./axios"


export const getPlaces = async (page = 1, limit = 10) => {
    return await axiosAuth.get(`/place?limit=${limit}&page=${page}`);
}

export const getPlace = async (id: string) => {
    return await axiosAuth.get(`/place/${id}`);
}

export const deletePlace = async (id: string) => {
    return await axiosAuth.delete(`/place/${id}`);
}

export const updatePlace = async (id: string, data: intialPlace) => {
    return await axiosAuth.patch(`/place/${id}`, data);
}

export const addPlace = async (data: intialPlace) => {
    return await axiosAuth.post(`/place`, data);
}

export const updateImage = async (id: string, data: placeImage) => {
    return await axiosAuth.patch(`/place/${id}/images`, data);
}