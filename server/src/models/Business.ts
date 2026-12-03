import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBusiness extends Document {
  name: string;
  legalName: string;
  businessType: string;
  industry: string;
  gstin: string;
  pan: string;
  address: string;
  city: string;
  state: string;
  country: string;
  financialYear: string;
  currency: 'INR';
  ownerId: Types.ObjectId;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const businessSchema = new Schema<IBusiness>(
  {
    name: { type: String, required: true, trim: true },
    legalName: { type: String, required: true, trim: true },
    businessType: { type: String, default: 'Private Limited' },
    industry: { type: String, default: 'Manufacturing' },
    gstin: { type: String, required: true, uppercase: true, trim: true },
    pan: { type: String, required: true, uppercase: true, trim: true },
    address: { type: String, default: '' },
    city: { type: String, default: 'Pune' },
    state: { type: String, default: 'Maharashtra' },
    country: { type: String, default: 'India' },
    financialYear: { type: String, default: 'FY 2026–27' },
    currency: { type: String, default: 'INR' },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Business = mongoose.model<IBusiness>('Business', businessSchema);
