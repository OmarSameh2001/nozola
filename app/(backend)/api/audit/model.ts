import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export type AuditAction =
  | 'user.ban'
  | 'user.unban'
  | 'place.approve'
  | 'place.reject'
  | 'place.ban'
  | 'place.unban'
  | 'report.resolve'
  | 'report.dismiss';

export interface IAuditLog extends Document {
  admin: Types.ObjectId;
  action: AuditAction;
  targetType: 'user' | 'place' | 'report';
  targetId: Types.ObjectId;
  meta?: Record<string, unknown>;
  createdAt: Date;
}

const auditSchema = new Schema<IAuditLog>(
  {
    admin: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true, index: true },
    targetType: { type: String, enum: ['user', 'place', 'report'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', auditSchema);

export default AuditLog;
