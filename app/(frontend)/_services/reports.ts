import { CreateReportDto, Report } from "../_dto/report";
import { axiosInstance } from "./axios";

export const createReport = async (placeId: string, dto: CreateReportDto) => {
  const { data } = await axiosInstance.post<{ message: string; report: Report }>(
    `/place/${placeId}/report`,
    dto,
  );
  return data;
};
