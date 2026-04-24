import { Paginated } from "../_dto/common";
import { AdminStats, AuditAction, AuditLog } from "../_dto/audit";
import { Place, PlaceStatus } from "../_dto/place";
import { Report, ReportStatus, ResolveReportDto } from "../_dto/report";
import { User, UserRole, UserStatus } from "../_dto/user";
import { axiosInstance } from "./axios";

export const fetchAdminStats = async () => {
  const { data } = await axiosInstance.get<AdminStats>("/admin");
  return data;
};

export interface AdminUserQuery {
  page?: number;
  limit?: number;
  status?: UserStatus;
  role?: UserRole;
  q?: string;
}

export const fetchAdminUsers = async (q: AdminUserQuery = {}) => {
  const params = new URLSearchParams();
  if (q.page) params.set("page", String(q.page));
  if (q.limit) params.set("limit", String(q.limit));
  if (q.status) params.set("status", q.status);
  if (q.role) params.set("role", q.role);
  if (q.q) params.set("q", q.q);
  const { data } = await axiosInstance.get<Paginated<User>>(
    `/admin/users?${params.toString()}`,
  );
  return data;
};

export const banUser = async (
  id: string,
  body: { status: UserStatus; reason?: string },
) => {
  const { data } = await axiosInstance.patch<{
    message: string;
    user: { id: string; status: UserStatus };
  }>(`/admin/users/${id}/ban`, body);
  return data;
};

export interface AdminPlaceQuery {
  page?: number;
  limit?: number;
  status?: PlaceStatus;
  category?: string;
  q?: string;
}

export const fetchAdminPlaces = async (q: AdminPlaceQuery = {}) => {
  const params = new URLSearchParams();
  if (q.page) params.set("page", String(q.page));
  if (q.limit) params.set("limit", String(q.limit));
  if (q.status) params.set("status", q.status);
  if (q.category) params.set("category", q.category);
  if (q.q) params.set("q", q.q);
  const { data } = await axiosInstance.get<Paginated<Place>>(
    `/admin/places?${params.toString()}`,
  );
  return data;
};

export const setPlaceStatus = async (
  id: string,
  body: { status: PlaceStatus; reason?: string },
) => {
  const { data } = await axiosInstance.patch<{ message: string; place: Place }>(
    `/admin/places/${id}/status`,
    body,
  );
  return data;
};

export const fetchAdminReports = async (
  q: { page?: number; limit?: number; status?: ReportStatus } = {},
) => {
  const params = new URLSearchParams();
  if (q.page) params.set("page", String(q.page));
  if (q.limit) params.set("limit", String(q.limit));
  if (q.status) params.set("status", q.status);
  const { data } = await axiosInstance.get<Paginated<Report>>(
    `/admin/reports?${params.toString()}`,
  );
  return data;
};

export const resolveReport = async (id: string, dto: ResolveReportDto) => {
  const { data } = await axiosInstance.patch<{ message: string; report: Report }>(
    `/admin/reports/${id}`,
    dto,
  );
  return data;
};

export interface AdminAuditQuery {
  page?: number;
  limit?: number;
  action?: AuditAction;
  targetType?: "user" | "place" | "report";
  targetId?: string;
}

export const fetchAdminAudit = async (q: AdminAuditQuery = {}) => {
  const params = new URLSearchParams();
  if (q.page) params.set("page", String(q.page));
  if (q.limit) params.set("limit", String(q.limit));
  if (q.action) params.set("action", q.action);
  if (q.targetType) params.set("targetType", q.targetType);
  if (q.targetId) params.set("targetId", q.targetId);
  const { data } = await axiosInstance.get<Paginated<AuditLog>>(
    `/admin/audit?${params.toString()}`,
  );
  return data;
};
