import mongoose, { Schema, Document } from 'mongoose';

export interface RecalledMemoryItem {
  id: string;
  text: string;
  type?: string | null;
  context?: string | null;
  occurredAt?: string | null;
  entities?: string[];
  documentId?: string | null;
}

export interface BudgetAllocationItem {
  platform: string;
  amount: number;
  percentage: number;
  rationale: string;
}

export interface RiskItem {
  risk: string;
  severity: 'high' | 'medium' | 'low';
  historicalPrecedent: string;
  mitigation: string;
}

export interface StructuredGroqRecommendation {
  executiveSummary: string;
  recommendedStrategy: string;
  platformMix: Array<{
    platform: string;
    role: string;
    reasoning: string;
  }>;
  budgetAllocation: BudgetAllocationItem[];
  expectedOutcomes: {
    estimatedSalesRange: string;
    estimatedRoiRange: string;
    primarySuccessMetric: string;
    predictionDisclaimer: string;
  };
  riskAnalysis: RiskItem[];
  howPastExperienceInfluencedThis: string;
  whyGenerated: string[];
  actionSteps: string[];
}

export interface IRecommendationHistory {
  recommendationId: string;
  businessId: string;
  campaignId: string;
  businessRequirements: {
    title: string;
    platforms: string[];
    budget: number;
    currency: string;
    objective: string;
    targetAudience: string;
    durationDays: number;
    notes?: string;
  };
  recalledMemories: RecalledMemoryItem[];
  hindsightReflection: {
    text: string;
    basedOnCount: number;
    basedOnFacts: Array<{ id?: string; text: string; type?: string }>;
  };
  aiRecommendation: StructuredGroqRecommendation;
  modelUsed: string;
  dataOrigin: 'sample_demo' | 'user_entered';
  createdAt: Date;
  updatedAt: Date;
}

export interface RecommendationHistoryDocument extends IRecommendationHistory, Document {}

const RecommendationHistorySchema = new Schema<RecommendationHistoryDocument>(
  {
    recommendationId: { type: String, required: true, unique: true, index: true },
    businessId: { type: String, required: true, index: true },
    campaignId: { type: String, required: true, index: true },
    businessRequirements: { type: Schema.Types.Mixed, required: true },
    recalledMemories: { type: Schema.Types.Mixed, default: [] },
    hindsightReflection: { type: Schema.Types.Mixed, required: true },
    aiRecommendation: { type: Schema.Types.Mixed, required: true },
    modelUsed: { type: String, required: true },
    dataOrigin: {
      type: String,
      enum: ['sample_demo', 'user_entered'],
      default: 'user_entered',
    },
  },
  {
    timestamps: true,
    collection: 'recommendation_history',
  }
);

export const RecommendationHistoryModel =
  mongoose.models.RecommendationHistory ||
  mongoose.model<RecommendationHistoryDocument>(
    'RecommendationHistory',
    RecommendationHistorySchema
  );
