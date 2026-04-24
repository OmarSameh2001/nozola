export type ReportStatus = "open" | "resolved" | "dismissed";

export interface ReportPlaceRef {
  _id: string;
  name: string;
  category?: string;
  status?: string;
}

export interface ReportReporterRef {
  _id: string;
  name: string;
  email: string;
}

export interface Report {
  _id: string;
  place: string | ReportPlaceRef;
  reporter: string | ReportReporterRef;
  reason: string;
  details?: string;
  status: ReportStatus;
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportDto {
  reason: string;
  details?: string;
}

export interface ResolveReportDto {
  status: "resolved" | "dismissed";
  note?: string;
}
