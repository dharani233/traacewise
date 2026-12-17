import axios from 'axios';
import type {
  Business,
  Campaign,
  CampaignOutcome,
  InsightsResponse,
  IntegrationHealthResponse,
  MemoriesResponse,
  RecalledMemoryItem,
  RecommendationHistory,
  StorageMode,
} from '../types/api';

const client = axios.create({
  baseURL: '/api',
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(err: unknown): {
  message: string;
  code?: string;
  missingSecret?: string;
} {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { error?: string; code?: string; missingSecret?: string; details?: Record<string, string[]> }
      | undefined;
    if (data?.details) {
      const firstField = Object.values(data.details).flat()[0];
      if (firstField) {
        return { message: firstField, code: data.code, missingSecret: data.missingSecret };
      }
    }
    return {
      message: data?.error || err.message || 'Request failed',
      code: data?.code,
      missingSecret: data?.missingSecret,
    };
  }
  return { message: err instanceof Error ? err.message : 'Unexpected error' };
}

export const api = {
  async getHealth() {
    const { data } = await client.get<{
      status: string;
      service: string;
      timestamp: string;
      storageMode: StorageMode;
    }>('/health');
    return data;
  },

  async getIntegrationHealth() {
    const { data } = await client.get<IntegrationHealthResponse>('/health/integrations');
    return data;
  },

  async getBusiness(businessId?: string) {
    const { data } = await client.get<{
      storageMode: StorageMode;
      business: Business | null;
      businesses: Business[];
    }>('/business', { params: businessId ? { businessId } : undefined });
    return data;
  },

  async saveBusiness(payload: Partial<Business> & { name: string }) {
    const { data } = await client.post<{
      storageMode: StorageMode;
      business: Business;
      hindsightBankSynced: boolean;
      hindsightBankError: string | null;
    }>('/business', payload);
    return data;
  },

  async getCampaigns(businessId?: string) {
    const { data } = await client.get<{
      storageMode: StorageMode;
      campaigns: Campaign[];
    }>('/campaigns', { params: businessId ? { businessId } : undefined });
    return data;
  },

  async getCampaignDetail(id: string) {
    const { data } = await client.get<{
      storageMode: StorageMode;
      business: Business | null;
      campaign: Campaign;
      outcome: CampaignOutcome | null;
      recommendations: RecommendationHistory[];
    }>(`/campaigns/${encodeURIComponent(id)}`);
    return data;
  },

  async createCampaign(payload: {
    businessId: string;
    title: string;
    platforms: string[];
    budget: number;
    currency?: string;
    objective: string;
    targetAudience: string;
    durationDays: number;
    notes?: string;
    dataOrigin?: 'sample_demo' | 'user_entered';
  }) {
    const { data } = await client.post<{
      storageMode: StorageMode;
      campaign: Campaign;
    }>('/campaign', payload);
    return data;
  },

  async analyzeCampaign(campaignId: string) {
    const { data } = await client.post<{
      storageMode: StorageMode;
      recommendation: RecommendationHistory;
    }>('/analyze', { campaignId });
    return data;
  },

  async submitOutcome(payload: {
    campaignId: string;
    actualSales: number;
    actualSpend: number;
    leadsGenerated: number;
    conversions: number;
    outcomeStatus: 'successful' | 'unsuccessful' | 'partial';
    customerFeedback: string;
    lessonsLearned: string;
    dataOrigin?: 'sample_demo' | 'user_entered';
  }) {
    const { data } = await client.post<{
      storageMode: StorageMode;
      outcome: CampaignOutcome;
      hindsightRetain: {
        retained: boolean;
        bankId: string;
        documentId: string;
        operationId: string | null;
        error: string | null;
      };
    }>('/outcome', payload);
    return data;
  },

  async getMemories(businessId?: string, q?: string) {
    const { data } = await client.get<MemoriesResponse>('/memories', {
      params: {
        ...(businessId ? { businessId } : {}),
        ...(q ? { q } : {}),
      },
    });
    return data;
  },

  async recallMemories(payload: { businessId?: string; query: string; budget?: 'low' | 'mid' | 'high' }) {
    const { data } = await client.post<{
      available: boolean;
      bankId: string;
      memories: RecalledMemoryItem[];
      entities: Record<string, unknown> | null;
      error: string | null;
    }>('/memory/recall', payload);
    return data;
  },

  async reflectMemories(payload: { businessId?: string; query: string; context?: string }) {
    const { data } = await client.post<{
      available: boolean;
      bankId: string;
      text: string;
      basedOnFacts: Array<{ id?: string; text: string; type?: string }>;
      error: string | null;
    }>('/memory/reflect', payload);
    return data;
  },

  async getInsights(businessId?: string) {
    const { data } = await client.get<InsightsResponse>('/insights', {
      params: businessId ? { businessId } : undefined,
    });
    return data;
  },

  async seedDemo() {
    const { data } = await client.post('/demo/seed');
    return data;
  },

  async resetDemo() {
    const { data } = await client.post('/demo/reset');
    return data;
  },
};
