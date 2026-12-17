import mongoose, { Schema, Document } from 'mongoose';

export interface IBusiness {
  businessId: string;
  name: string;
  industry: string;
  location: string;
  targetAudience: string;
  primaryProducts: string;
  monthlyMarketingBudget: number;
  currency: string;
  hindsightBankId: string;
  description?: string;
  dataOrigin: 'sample_demo' | 'user_entered';
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessDocument extends IBusiness, Document {}

const BusinessSchema = new Schema<BusinessDocument>(
  {
    businessId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    industry: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    targetAudience: { type: String, required: true, trim: true },
    primaryProducts: { type: String, required: true, trim: true },
    monthlyMarketingBudget: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'INR' },
    hindsightBankId: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dataOrigin: {
      type: String,
      enum: ['sample_demo', 'user_entered'],
      default: 'user_entered',
    },
  },
  {
    timestamps: true,
    collection: 'businesses',
  }
);

export const BusinessModel =
  mongoose.models.Business || mongoose.model<BusinessDocument>('Business', BusinessSchema);
