import "server-only";
import AuditLog from "../api/audit/model";
import type { AuditAction, IAuditLog } from "../api/audit/model";
import { Types } from "mongoose";

export async function logAudit(params: {
  adminId: string;
  action: AuditAction;
  targetType: IAuditLog['targetType'];
  targetId: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await AuditLog.create({
      admin: new Types.ObjectId(params.adminId),
      action: params.action,
      targetType: params.targetType,
      targetId: new Types.ObjectId(params.targetId),
      meta: params.meta,
    });
  } catch (err) {
    console.error('[audit] failed to log:', err);
  }
}
