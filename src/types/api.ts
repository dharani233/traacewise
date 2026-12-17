export type DataOrigin = 'sample_demo' | 'user_entered';
export type StorageMode = 'mongodb_atlas' | 'ephemeral_preview';

export interface IntegrationHealthResponse {
  timestamp: string;
  storageMode: StorageMode;
  mongodb: {
    configured: boolean;
    connected: boolean;
    readyState: number;
    stateLabel: string;
    databaseName: string | null;
    error: string | null;
  };
  hindsight: {
    configured: boolean;
    connected: boolean;
    baseUrl: string;
    apiVersion: string | null;
    features: Record<string, unknown> | null;
    error: string | null;
  };
  groq: {
    configured: boolean;
    connected: boolean;
    model: string;
    modelAvailable: boolean;
    error: string | null;
  };
}

export interface Business {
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
  dataOrigin: DataOrigin;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignOutcome {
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
  dataOrigin: DataOrigin;
  submittedAt: string;
}

export interface Campaign {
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
  dataOrigin: DataOrigin;
  createdAt: string;
  updatedAt: string;
  outcome?: CampaignOutcome | null;
  recommendationsCount?: number;
}

export interface RecalledMemoryItem {
  id: string;
  text: string;
  type?: string | null;
  context?: string | null;
  occurredAt?: string | null;
  entities?: string[];
  documentId?: string | null;
}

export interface RecommendationHistory {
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
  aiRecommendation: {
    executiveSummary: string;
    recommendedStrategy: string;
    platformMix: Array<{ platform: string; role: string; reasoning: string }>;
    budgetAllocation: Array<{
      platform: string;
      amount: number;
      percentage: number;
      rationale: string;
    }>;
    expectedOutcomes: {
      estimatedSalesRange: string;
      estimatedRoiRange: string;
      primarySuccessMetric: string;
      predictionDisclaimer: string;
    };
    riskAnalysis: Array<{
      risk: string;
      severity: 'high' | 'medium' | 'low';
      historicalPrecedent: string;
      mitigation: string;
    }>;
    howPastExperienceInfluencedThis: string;
    whyGenerated: string[];
    actionSteps: string[];
  };
  modelUsed: string;
  dataOrigin: DataOrigin;
  createdAt: string;
}

export interface InsightsResponse {
  storageMode: StorageMode;
  business: Business | null;
  summary: {
    totalCampaigns: number;
    totalDecisions: number;
    completedCampaigns: number;
    successfulCampaigns: number;
    failedCampaigns: number;
    partialCampaigns: number;
    totalPlannedBudget: number;
    totalActualSpend: number;
    totalActualSales: number;
    overallRoiPercent: number;
    retainedMemoriesCount: number;
  };
  campaignTimeline: Array<{
    campaignId: string;
    title: string;
    platforms: string[];
    budget: number;
    actualSpend: number | null;
    actualSales: number | null;
    roiPercent: number | null;
    status: string;
    outcomeStatus: string | null;
    hindsightRetained: boolean;
    dataOrigin: DataOrigin;
    analysesCount: number;
    createdAt: string;
  }>;
  platformBreakdown: Array<{
    platform: string;
    campaigns: number;
    spend: number;
    sales: number;
    wins: number;
    losses: number;
  }>;
  lessonsLog: Array<{
    outcomeId: string;
    campaignId: string;
    outcomeStatus: string;
    roiPercent: number;
    lessonsLearned: string;
    customerFeedback: string;
    hindsightRetained: boolean;
    dataOrigin: DataOrigin;
    submittedAt: string;
  }>;
  recentDecisions: RecommendationHistory[];
}

export interface MemoriesResponse {
  storageMode: StorageMode;
  bankId: string;
  hindsight: {
    available: boolean;
    total: number;
    items: Array<{
      id: string;
      text: string;
      type: string | null;
      context: string | null;
      documentId: string | null;
      occurredStart: string | null;
      mentionedAt: string | null;
      entities: string[];
      tags: string[];
    }>;
    error: string | null;
  };
  outcomeAuditLog: CampaignOutcome[];
  storedReflections: Array<{
    recommendationId: string;
    campaignId: string;
    title: string;
    recalledCount: number;
    reflectionText: string;
    basedOnFacts: Array<{ id?: string; text: string; type?: string }>;
    createdAt: string;
  }>;
}
