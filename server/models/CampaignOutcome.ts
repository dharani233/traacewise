import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignOutcome {
  outcomeId: string;
  campaignId: string;
  businessId: string;
  actualSales: number;
  actualSpend: number;
  leadsGenerated: number;
  conversions: number;
  roiPercent: number;
  outcomeStatus: 'successful' | 'unsuccessful' | 'partial';
  customerFeedback: string;
  lessonsLearned: string;
  hindsightRetained: boolean;
  hindsightOperationId?: string;
  hindsightDocumentId?: string;
  hindsightError?: string;
  dataOrigin: 'sample_demo' | 'user_entered';
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignOutcomeDocument extends ICampaignOutcome, Document {}

const CampaignOutcomeSchema = new Schema<CampaignOutcomeDocument>(
  {
    outcomeId: { type: String, required: true, unique: true, index: true },
    campaignId: { type: String, required: true, index: true },
    businessId: { type: String, required: true, index: true },
    actualSales: { type: Number, required: true, min: 0 },
    actualSpend: { type: Number, required: true, min: 0 },
    leadsGenerated: { type: Number, default: 0, min: 0 },
    conversions: { type: Number, default: 0, min: 0 },
    roiPercent: { type: Number, required: true },
    outcomeStatus: {
      type: String,
      enum: ['successful', 'unsuccessful', 'partial'],
      required: true,
    },
    customerFeedback: { type: String, required: true, trim: true },
    lessonsLearned: { type: String, required: true, trim: true },
    hindsightRetained: { type: Boolean, default: false },
    hindsightOperationId: { type: String },
    hindsightDocumentId: { type: String },
    hindsightError: { type: String },
    dataOrigin: {
      type: String,
      enum: ['sample_demo', 'user_entered'],
      default: 'user_entered',
    },
    submittedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    collection: 'campaign_outcomes',
  }
);

export const CampaignOutcomeModel =
  mongoose.models.CampaignOutcome ||
  mongoose.model<CampaignOutcomeDocument>('CampaignOutcome', CampaignOutcomeSchema);
