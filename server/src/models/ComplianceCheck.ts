import mongoose, { Document, Schema, Types } from 'mongoose';

export type ComplianceModule = 'ACCOUNTING' | 'AUDIT' | 'ADVISORY';
export type ComplianceSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type ComplianceStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface IComplianceCheck extends Document {
  businessId: Types.ObjectId;
  code: string;
  module: ComplianceModule;
  severity: ComplianceSeverity;
  title: string;
  shortDescription: string;
  amountPaise: number;
  targetRoute: string;
  status: ComplianceStatus;
  detectedAt: string;
  whatHappened: string;
  whatIsWrong: string;
  whyItMatters: string;
  whatCouldHappenNext: string;
  whatToDo: string[];
  linkedRecords: string[];
  evidenceNote?: string;
  resolvedAt?: Date;
  resolvedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const complianceCheckSchema = new Schema<IComplianceCheck>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    code: { type: String, required: true },
    module: { type: String, enum: ['ACCOUNTING', 'AUDIT', 'ADVISORY'], required: true },
    severity: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], required: true },
    title: { type: String, required: true },
    shortDescription: { type: String, required: true },
    amountPaise: { type: Number, required: true, integer: true, min: 0 },
    targetRoute: { type: String, default: '/audit/exceptions' },
    status: {
      type: String,
      enum: ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'],
      default: 'OPEN',
    },
    detectedAt: { type: String, required: true },
    whatHappened: { type: String, required: true },
    whatIsWrong: { type: String, required: true },
    whyItMatters: { type: String, required: true },
    whatCouldHappenNext: { type: String, required: true },
    whatToDo: { type: [String], default: [] },
    linkedRecords: { type: [String], default: [] },
    evidenceNote: { type: String },
    resolvedAt: { type: Date },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

complianceCheckSchema.index({ businessId: 1, status: 1 });
complianceCheckSchema.index({ businessId: 1, severity: 1 });

export const ComplianceCheck = mongoose.model<IComplianceCheck>('ComplianceCheck', complianceCheckSchema);
