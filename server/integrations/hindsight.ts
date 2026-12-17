import { HindsightClient, HindsightError } from '@vectorize-io/hindsight-client';
import { getEnvConfig } from '../config/env';
import type { IBusiness } from '../models/Business';
import type { RecalledMemoryItem } from '../models/RecommendationHistory';

export interface HindsightHealthStatus {
  configured: boolean;
  connected: boolean;
  baseUrl: string;
  apiVersion: string | null;
  features: Record<string, unknown> | null;
  error: string | null;
}

export interface RetainOutcomePayload {
  business: IBusiness;
  campaignId: string;
  campaignTitle: string;
  platforms: string[];
  budget: number;
  currency: string;
  objective: string;
  targetAudience: string;
  actualSales: number;
  actualSpend: number;
  leadsGenerated: number;
  conversions: number;
  roiPercent: number;
  outcomeStatus: 'successful' | 'unsuccessful' | 'partial';
  customerFeedback: string;
  lessonsLearned: string;
  dataOrigin: 'sample_demo' | 'user_entered';
  submittedAt: Date;
}

export interface RetainOutcomeResult {
  retained: boolean;
  bankId: string;
  documentId: string;
  operationId: string | null;
  itemsCount: number;
  error: string | null;
}

export interface RecallResultBundle {
  available: boolean;
  bankId: string;
  memories: RecalledMemoryItem[];
  entities: Record<string, unknown> | null;
  error: string | null;
}

export interface ReflectResultBundle {
  available: boolean;
  bankId: string;
  text: string;
  basedOnFacts: Array<{ id?: string; text: string; type?: string }>;
  error: string | null;
}

export interface ListedMemoryItem {
  id: string;
  text: string;
  type: string | null;
  context: string | null;
  documentId: string | null;
  occurredStart: string | null;
  mentionedAt: string | null;
  entities: string[];
  tags: string[];
}

export class IntegrationNotConfiguredError extends Error {
  public code: string;
  public missingSecret: string;

  constructor(code: string, missingSecret: string, message: string) {
    super(message);
    this.name = 'IntegrationNotConfiguredError';
    this.code = code;
    this.missingSecret = missingSecret;
  }
}

function createHindsightClient(): { client: HindsightClient; baseUrl: string } {
  const { hindsightApiKey, hindsightBaseUrl } = getEnvConfig();
  if (!hindsightApiKey) {
    throw new IntegrationNotConfiguredError(
      'HINDSIGHT_NOT_CONFIGURED',
      'HINDSIGHT_API_KEY',
      'HINDSIGHT_API_KEY is not configured. Add HINDSIGHT_API_KEY in Google AI Studio -> Settings -> Secrets to enable Hindsight persistent memory.'
    );
  }

  const client = new HindsightClient({
    baseUrl: hindsightBaseUrl,
    apiKey: hindsightApiKey,
    userAgent: 'tracewise-ai/1.0.0',
  });

  return { client, baseUrl: hindsightBaseUrl };
}

function formatHindsightError(err: unknown): string {
  if (err instanceof IntegrationNotConfiguredError) {
    return err.message;
  }
  if (err instanceof HindsightError) {
    return `Hindsight API error (${err.statusCode ?? 'unknown'}): ${err.message}`;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Unknown Hindsight service error';
}

export async function getHindsightHealth(): Promise<HindsightHealthStatus> {
  const { hindsightApiKey, hindsightBaseUrl } = getEnvConfig();
  if (!hindsightApiKey) {
    return {
      configured: false,
      connected: false,
      baseUrl: hindsightBaseUrl,
      apiVersion: null,
      features: null,
      error: 'HINDSIGHT_API_KEY is not configured in environment secrets.',
    };
  }

  try {
    const { client } = createHindsightClient();
    const version = await client.getVersion();
    return {
      configured: true,
      connected: true,
      baseUrl: hindsightBaseUrl,
      apiVersion: version.api_version || null,
      features: (version.features as Record<string, unknown>) || null,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      baseUrl: hindsightBaseUrl,
      apiVersion: null,
      features: null,
      error: formatHindsightError(err),
    };
  }
}

export async function ensureBusinessBank(business: IBusiness): Promise<void> {
  const { client } = createHindsightClient();
  await client.createBank(business.hindsightBankId, {
    name: `${business.name} Decision Memory`,
    background: `Business marketing decision intelligence memory bank for ${business.name} (${business.industry}, ${business.location}). Primary products: ${business.primaryProducts}.`,
    retainMission:
      'Extract concrete marketing campaign decisions, platform choices, budget amounts, actual sales outcomes, ROI figures, customer feedback, and repeatable lessons learned or mistakes to avoid.',
    reflectMission:
      'Synthesize marketing campaign performance patterns, identify repeated mistakes, compare channel ROI across past campaigns, and explain evidence-based lessons for upcoming budget decisions.',
    enableObservations: true,
  });
}

export async function retainCampaignOutcome(
  payload: RetainOutcomePayload
): Promise<RetainOutcomeResult> {
  const bankId = payload.business.hindsightBankId;
  const documentId = `campaign-${payload.campaignId}-outcome`;

  try {
    const { client } = createHindsightClient();
    await ensureBusinessBank(payload.business);

    const narrative = [
      `Business: ${payload.business.name} (${payload.business.industry}, ${payload.business.location})`,
      `Data Origin: ${payload.dataOrigin === 'sample_demo' ? 'Verified Sample Demo Experience' : 'User-Submitted Campaign Outcome'}`,
      `Campaign ID: ${payload.campaignId}`,
      `Campaign Title: ${payload.campaignTitle}`,
      `Platforms Used: ${payload.platforms.join(', ')}`,
      `Planned Budget: ${payload.currency} ${payload.budget.toLocaleString()}`,
      `Actual Spend: ${payload.currency} ${payload.actualSpend.toLocaleString()}`,
      `Objective: ${payload.objective}`,
      `Target Audience: ${payload.targetAudience}`,
      `Actual Sales Achieved: ${payload.currency} ${payload.actualSales.toLocaleString()}`,
      `Leads Generated: ${payload.leadsGenerated}`,
      `Conversions: ${payload.conversions}`,
      `Net ROI: ${payload.roiPercent}%`,
      `Outcome Classification: ${payload.outcomeStatus.toUpperCase()}`,
      `Customer & Market Feedback: ${payload.customerFeedback}`,
      `Key Lesson Learned: ${payload.lessonsLearned}`,
    ].join('\n');

    const response = await client.retain(bankId, narrative, {
      timestamp: payload.submittedAt,
      context: `Marketing campaign outcome recorded for ${payload.business.name}: ${payload.campaignTitle} (${payload.outcomeStatus})`,
      documentId,
      tags: [
        'marketing-campaign',
        `outcome:${payload.outcomeStatus}`,
        `origin:${payload.dataOrigin}`,
        ...payload.platforms.map((p) => `platform:${p.toLowerCase().replace(/\s+/g, '-')}`),
      ],
      metadata: {
        businessId: payload.business.businessId,
        campaignId: payload.campaignId,
        outcomeStatus: payload.outcomeStatus,
        budget: String(payload.budget),
        actualSales: String(payload.actualSales),
        roiPercent: String(payload.roiPercent),
        dataOrigin: payload.dataOrigin,
      },
    });

    return {
      retained: Boolean(response.success),
      bankId,
      documentId,
      operationId: response.operation_id || null,
      itemsCount: response.items_count || 1,
      error: null,
    };
  } catch (err) {
    return {
      retained: false,
      bankId,
      documentId,
      operationId: null,
      itemsCount: 0,
      error: formatHindsightError(err),
    };
  }
}

export async function recallCampaignMemories(
  bankId: string,
  query: string,
  options?: { budget?: 'low' | 'mid' | 'high'; maxTokens?: number }
): Promise<RecallResultBundle> {
  const { client } = createHindsightClient();
  const response = await client.recall(bankId, query, {
    budget: options?.budget || 'mid',
    maxTokens: options?.maxTokens || 4096,
    includeEntities: true,
    includeSourceFacts: true,
  });

  const memories: RecalledMemoryItem[] = (response.results || []).map((item) => ({
    id: item.id,
    text: item.text,
    type: item.type ?? null,
    context: item.context ?? null,
    occurredAt: item.occurred_start ?? item.mentioned_at ?? null,
    entities: item.entities ?? [],
    documentId: item.document_id ?? null,
  }));

  return {
    available: true,
    bankId,
    memories,
    entities: (response.entities as Record<string, unknown>) || null,
    error: null,
  };
}

export async function reflectOnCampaigns(
  bankId: string,
  query: string,
  context?: string
): Promise<ReflectResultBundle> {
  const { client } = createHindsightClient();
  const response = await client.reflect(bankId, query, {
    context,
    budget: 'mid',
    includeFacts: true,
  });

  const basedOnFacts: Array<{ id?: string; text: string; type?: string }> = [];
  if (response.based_on?.memories) {
    for (const fact of response.based_on.memories) {
      basedOnFacts.push({
        id: fact.id ?? undefined,
        text: fact.text,
        type: fact.type ?? 'memory',
      });
    }
  }
  if (response.based_on?.mental_models) {
    for (const mm of response.based_on.mental_models) {
      basedOnFacts.push({
        id: mm.id,
        text: mm.text || mm.id,
        type: 'mental_model',
      });
    }
  }

  return {
    available: true,
    bankId,
    text: response.text,
    basedOnFacts,
    error: null,
  };
}

export async function listBankMemories(
  bankId: string,
  options?: { limit?: number; q?: string }
): Promise<{ available: boolean; total: number; items: ListedMemoryItem[]; error: string | null }> {
  try {
    const { client } = createHindsightClient();
    const res = await client.listMemories(bankId, {
      limit: options?.limit || 50,
      q: options?.q || undefined,
    });

    const items: ListedMemoryItem[] = (res.items || []).map((m) => ({
      id: m.id,
      text: m.text || '',
      type: m.fact_type ?? null,
      context: m.context ?? null,
      documentId: m.document_id ?? null,
      occurredStart: m.occurred_start ?? null,
      mentionedAt: m.mentioned_at ?? null,
      entities: Array.isArray(m.entities)
        ? m.entities.map((e) => String(e))
        : typeof m.entities === 'string' && m.entities.trim()
          ? m.entities.split(',').map((s) => s.trim())
          : [],
      tags: Array.isArray(m.tags) ? m.tags : [],
    }));

    return {
      available: true,
      total: res.total ?? items.length,
      items,
      error: null,
    };
  } catch (err) {
    return {
      available: false,
      total: 0,
      items: [],
      error: formatHindsightError(err),
    };
  }
}
