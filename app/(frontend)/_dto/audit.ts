export type AuditAction =
  | "user.ban"
  | "user.unban"
  | "place.approve"
  | "place.reject"
  | "place.ban"
  | "place.unban"
  | "report.resolve"
  | "report.dismiss";

export interface AuditAdminRef {
  _id: string;
  name: string;
  email: string;
}

export interface AuditLog {
  _id: string;
  admin: string | AuditAdminRef;
  action: AuditAction;
  targetType: "user" | "place" | "report";
  targetId: string;
  meta?: Record<string, unknown>;
  createdAt: string;
}

export interface AdminStats {
  users: { total: number; active: number; banned: number; owners: number };
  places: {
    pending: number;
    approved: number;
    rejected: number;
    banned: number;
    total: number;
  };
  reports: { open: number };
}
