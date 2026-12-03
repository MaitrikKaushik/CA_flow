import mongoose, { Document, Schema, Types } from 'mongoose';

export type UserRole = 'OWNER' | 'ACCOUNTANT' | 'REVIEWER';

export interface IMembership extends Document {
  userId: Types.ObjectId;
  businessId: Types.ObjectId;
  role: UserRole;
  permissions: {
    canEditBooks: boolean;
    canResolveAudit: boolean;
    canManageSettings: boolean;
  };
  status: 'ACTIVE' | 'INVITED' | 'REVOKED';
  createdAt: Date;
  updatedAt: Date;
}

const membershipSchema = new Schema<IMembership>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    role: { type: String, enum: ['OWNER', 'ACCOUNTANT', 'REVIEWER'], required: true },
    permissions: {
      canEditBooks: { type: Boolean, default: true },
      canResolveAudit: { type: Boolean, default: true },
      canManageSettings: { type: Boolean, default: true },
    },
    status: { type: String, enum: ['ACTIVE', 'INVITED', 'REVOKED'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

membershipSchema.index({ userId: 1, businessId: 1 }, { unique: true });

export const Membership = mongoose.model<IMembership>('Membership', membershipSchema);
