import Groq from 'groq-sdk';
import { z } from 'zod';
import { getEnvConfig } from '../config/env';
import type { IBusiness } from '../models/Business';
import type { RecalledMemoryItem, StructuredGroqRecommendation } from '../models/RecommendationHistory';
import { IntegrationNotConfiguredError } from './hindsight';

export interface GroqHealthStatus {
  configured: boolean;
  connected: boolean;
  model: string;
  modelAvailable: boolean;
  availableModels?: string[];
  error: string | null;
}

const PREFERRED_GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'openai/gpt-oss-120b',
  'qwen/qwen3-32b',
  'llama-3.1-8b-instant',
];

const RecommendationOutputSchema = z.object({
  executiveSummary: z.string().min(1),
  recommendedStrategy: z.string().min(1),
  platformMix: z
    .array(
      z.object({
        platform: z.string(),
        role: z.string(),
        reasoning: z.string(),
      })
    )
    .min(1),
  budgetAllocation: z
    .array(
      z.object({
        platform: z.string(),
        amount: z.number().nonnegative(),
        percentage: z.number().min(0).max(100),
        rationale: z.string(),
      })
    )
    .min(1),
  expectedOutcomes: z.object({
    estimatedSalesRange: z.string(),
    estimatedRoiRange: z.string(),
    primarySuccessMetric: z.string(),
    predictionDisclaimer: z.string(),
  }),
  riskAnalysis: z
    .array(
      z.object({
        risk: z.string(),
        severity: z.enum(['high', 'medium', 'low']),
        historicalPrecedent: z.string(),
        mitigation: z.string(),
      })
    )
    .min(1),
  howPastExperienceInfluencedThis: z.string().min(1),
  whyGenerated: z.array(z.string()).min(1),
  actionSteps: z.array(z.string()).min(1),
});

function createGroqClient(): { client: Groq; configuredModel: string } {
  const { groqApiKey, groqModel } = getEnvConfig();
  if (!groqApiKey) {
    throw new IntegrationNotConfiguredError(
      'GROQ_NOT_CONFIGURED',
      'GROQ_API_KEY',
      'GROQ_API_KEY is not configured. Add GROQ_API_KEY in Google AI Studio -> Settings -> Secrets to enable Groq AI recommendations.'
    );
  }
  const client = new Groq({
    apiKey: groqApiKey,
    maxRetries: 3,
  });
  return { client, configuredModel: groqModel };
}

function isChatModelId(id: string): boolean {
  const lower = id.toLowerCase();
  return (
    !lower.includes('whisper') &&
    !lower.includes('tts') &&
    !lower.includes('guard') &&
    !lower.includes('safeguard') &&
    !lower.includes('orpheus')
  );
}

async function resolveAvailableGroqModel(
  client: Groq,
  configuredModel: string
): Promise<{ resolvedModel: string; modelIds: string[]; exactMatch: boolean }> {
  const list = await client.models.list();
  const modelIds = (list.data || []).map((m) => m.id).filter(Boolean);
  if (modelIds.includes(configuredModel)) {
    return { resolvedModel: configuredModel, modelIds, exactMatch: true };
  }

  for (const candidate of PREFERRED_GROQ_MODELS) {
    if (modelIds.includes(candidate)) {
      return { resolvedModel: candidate, modelIds, exactMatch: true };
    }
  }

  const firstChat = modelIds.find(isChatModelId);
  return {
    resolvedModel: firstChat || configuredModel,
    modelIds,
    exactMatch: Boolean(firstChat),
  };
}

export async function getGroqHealth(): Promise<GroqHealthStatus> {
  const { groqApiKey, groqModel } = getEnvConfig();
  if (!groqApiKey) {
    return {
      configured: false,
      connected: false,
      model: groqModel,
      modelAvailable: false,
      error: 'GROQ_API_KEY is not configured in environment secrets.',
    };
  }

  try {
    const { client, configuredModel } = createGroqClient();
    const { resolvedModel, modelIds, exactMatch } = await resolveAvailableGroqModel(
      client,
      configuredModel
    );

    return {
      configured: true,
      connected: true,
      model: resolvedModel,
      modelAvailable: exactMatch,
      availableModels: modelIds.filter(isChatModelId).slice(0, 12),
      error: exactMatch
        ? null
        : `Connected to Groq API, but no supported chat completion model was found (${modelIds.join(', ')}).`,
    };
  } catch (err) {
    const message =
      err instanceof Groq.APIError
        ? `Groq API error (${err.status ?? 'unknown'}): ${err.message}`
        : err instanceof Error
          ? err.message
          : 'Unknown Groq connection error';
    return {
      configured: true,
      connected: false,
      model: groqModel,
      modelAvailable: false,
      error: message,
    };
  }
}

export async function generateCampaignRecommendation(params: {
  business: IBusiness;
  campaignRequirements: {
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
  hindsightReflectionText: string;
}): Promise<{ recommendation: StructuredGroqRecommendation; modelUsed: string }> {
  const { client, configuredModel } = createGroqClient();
  const { resolvedModel } = await resolveAvailableGroqModel(client, configuredModel);

  const systemPrompt = [
    'You are TRACEWISE AI, an evidence-driven marketing decision intelligence engine for small and medium businesses.',
    'You MUST base your campaign strategy on the recalled Hindsight memories and Hindsight reflection provided below.',
    'Never ignore prior campaign failures or successes. Never invent fake past sales numbers. Clearly distinguish AI-generated predictions from historical facts.',
    'Respond ONLY with a valid JSON object matching this exact schema:',
    JSON.stringify({
      executiveSummary: 'Concise 2-3 sentence summary grounded in historical memory',
      recommendedStrategy: 'Detailed strategy paragraph',
      platformMix: [
        {
          platform: 'Platform name',
          role: 'Role in funnel (e.g., High-intent capture / Visual retargeting)',
          reasoning: 'Why this platform fits given past campaign evidence',
        },
      ],
      budgetAllocation: [
        {
          platform: 'Platform name',
          amount: 15000,
          percentage: 50,
          rationale: 'Why this exact allocation avoids past mistakes',
        },
      ],
      expectedOutcomes: {
        estimatedSalesRange: 'AI prediction range with currency',
        estimatedRoiRange: 'AI prediction ROI % range',
        primarySuccessMetric: 'Target KPI to track',
        predictionDisclaimer: 'Explicit statement that these are AI projections, not actual outcomes',
      },
      riskAnalysis: [
        {
          risk: 'Specific risk',
          severity: 'high | medium | low',
          historicalPrecedent: 'Reference to past recalled memory or lack of precedent',
          mitigation: 'Concrete action to prevent repeating the mistake',
        },
      ],
      howPastExperienceInfluencedThis:
        'Explicit narrative explaining how recalled campaigns and Hindsight reflection directly shaped this budget and channel plan',
      whyGenerated: ['Bullet reason 1', 'Bullet reason 2'],
      actionSteps: ['Step 1', 'Step 2', 'Step 3'],
    }),
  ].join('\n\n');

  const userPrompt = [
    '=== BUSINESS PROFILE (STORED RECORD) ===',
    `Name: ${params.business.name}`,
    `Industry: ${params.business.industry}`,
    `Location: ${params.business.location}`,
    `Products: ${params.business.primaryProducts}`,
    `Target Audience: ${params.business.targetAudience}`,
    '',
    '=== CURRENT CAMPAIGN REQUIREMENTS (USER INPUT) ===',
    `Campaign Title: ${params.campaignRequirements.title}`,
    `Requested Platforms: ${params.campaignRequirements.platforms.join(', ')}`,
    `Total Budget: ${params.campaignRequirements.currency} ${params.campaignRequirements.budget}`,
    `Objective: ${params.campaignRequirements.objective}`,
    `Target Audience: ${params.campaignRequirements.targetAudience}`,
    `Duration: ${params.campaignRequirements.durationDays} days`,
    `Notes: ${params.campaignRequirements.notes || 'None'}`,
    '',
    '=== RECALLED HINDSIGHT MEMORIES (PERSISTENT MEMORY) ===',
    params.recalledMemories.length > 0
      ? params.recalledMemories
          .map((m, idx) => `[Memory ${idx + 1}] (${m.type || 'fact'}) ${m.text}`)
          .join('\n')
      : 'No prior campaign memories were found in this Hindsight memory bank yet.',
    '',
    '=== HINDSIGHT REFLECTION INSIGHT ===',
    params.hindsightReflectionText || 'No prior reflection summary available.',
    '',
    `Ensure budgetAllocation amounts sum cleanly to ${params.campaignRequirements.budget} (${params.campaignRequirements.currency}) and percentages sum to 100.`,
  ].join('\n');

  try {
    const completion = await client.chat.completions.create({
      model: resolvedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.35,
      max_completion_tokens: 2048,
      response_format: { type: 'json_object' },
    });

    const rawContent = completion.choices[0]?.message?.content;
    if (!rawContent) {
      throw new Error('Groq returned an empty completion response.');
    }

    const parsedJson = JSON.parse(rawContent);
    const validated = RecommendationOutputSchema.parse(parsedJson);

    return {
      recommendation: validated,
      modelUsed: resolvedModel,
    };
  } catch (err) {
    if (err instanceof Groq.APIError) {
      if (err.status === 429) {
        throw new Error('Groq API rate limit reached (429). Please wait a moment and try again.');
      }
      throw new Error(`Groq API error (${err.status ?? 'unknown'}): ${err.message}`);
    }
    throw err;
  }
}
