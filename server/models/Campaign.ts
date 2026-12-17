import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaign {
  campaignId: string;
  businessId: string;
  title: string;
  platforms: string[];
  budget: number;
  currency: string;
  objective: string;
  targetAudience: string;
  durationDays: number;
  notes?: string;
  status: 'planned' | 'active' | 'completed';
  dataOrigin: 'sample_demo' | 'user_entered';
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignDocument extends ICampaign, Document {}

const CampaignSchema = new Schema<CampaignDocument>(
  {
    campaignId: { type: String, required: true, unique: true, index: true },
    businessId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    platforms: { type: [String], required: true, default: [] },
    budget: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'INR' },
    objective: { type: String, required: true, trim: true },
    targetAudience: { type: String, required: true, trim: true },
    durationDays: { type: Number, required: true, default: 30, min: 1 },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['planned', 'active', 'completed'],
      default: 'planned',
    },
    dataOrigin: {
      type: String,
      enum: ['sample_demo', 'user_entered'],
      default: 'user_entered',
    },
  },
  {
    timestamps: true,
    collection: 'campaigns',
  }
);

export const CampaignModel =
  mongoose.models.Campaign || mongoose.model<CampaignDocument>('Campaign', CampaignSchema);
