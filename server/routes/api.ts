import { Router, Request, Response } from 'express';
import {
  AnalyzeRequestSchema,
  BusinessInputSchema,
  CampaignInputSchema,
  MemoryRecallSchema,
  MemoryReflectSchema,
  OutcomeInputSchema,
} from '../utils/validation';
import {
  createCampaignRecord,
  getBusinessById,
  getCampaignById,
  getOutcomeByCampaignId,
  getStorageMode,
  listBusinesses,
  listCampaigns,
  listOutcomes,
  listRecommendations,
  resetFreshBiteDemo,
  upsertBusiness,
} from '../services/dataStore';
import {
  analyzeCampaignWithHindsightAndGroq,
  buildBusinessInsights,
  recordCampaignOutcomeAndRetain,
  seedDemoAndSyncHindsight,
} from '../services/decisionEngine';
import { getMongoHealth } from '../integrations/mongodb';
import {
  ensureBusinessBank,
  getHindsightHealth,
  IntegrationNotConfiguredError,
  listBankMemories,
  recallCampaignMemories,
  reflectOnCampaigns,
} from '../integrations/hindsight';
import { getGroqHealth } from '../integrations/groq';

export const apiRouter = Router();

function handleRouteError(res: Response, err: unknown) {
  if (err instanceof IntegrationNotConfiguredError) {
    return res.status(503).json({
      error: err.message,
      code: err.code,
      missingSecret: err.missingSecret,
    });
  }
  const statusCode = (err as { statusCode?: number })?.statusCode || 500;
  const message = err instanceof Error ? err.message : 'Internal server error';
  return res.status(statusCode).json({ error: message });
}

// 1. Health Check
apiRouter.get('/health', async (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'TRACEWISE AI API',
    timestamp: new Date().toISOString(),
    storageMode: getStorageMode(),
  });
});

// 2. Integration Health Checks
apiRouter.get('/health/integrations', async (_req: Request, res: Response) => {
  try {
    const [mongodb, hindsight, groq] = await Promise.all([
      getMongoHealth(),
      getHindsightHealth(),
      getGroqHealth(),
    ]);
    res.json({
      timestamp: new Date().toISOString(),
      storageMode: getStorageMode(),
      mongodb,
      hindsight,
      groq,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// 3. Business Profile Routes
apiRouter.get('/business', async (req: Request, res: Response) => {
  try {
    const businessId = typeof req.query.businessId === 'string' ? req.query.businessId : undefined;
    const businesses = await listBusinesses();
    const active = businessId
      ? businesses.find((b) => b.businessId === businessId) || null
      : businesses[0] || null;
    res.json({
      storageMode: getStorageMode(),
      business: active,
      businesses,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

apiRouter.post('/business', async (req: Request, res: Response) => {
  try {
    const parsed = BusinessInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const business = await upsertBusiness({
      ...parsed.data,
      dataOrigin: 'user_entered',
    });

    let hindsightBankSynced = false;
    let hindsightBankError: string | null = null;
    try {
      await ensureBusinessBank(business);
      hindsightBankSynced = true;
    } catch (err) {
      hindsightBankError = err instanceof Error ? err.message : 'Unable to sync Hindsight bank';
    }

    res.status(201).json({
      storageMode: getStorageMode(),
      business,
      hindsightBankSynced,
      hindsightBankError,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// 4. Campaign Routes
apiRouter.post('/campaign', async (req: Request, res: Response) => {
  try {
    const parsed = CampaignInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const business = await getBusinessById(parsed.data.businessId);
    if (!business) {
      return res.status(404).json({ error: `Business "${parsed.data.businessId}" not found.` });
    }

    const campaign = await createCampaignRecord({
      ...parsed.data,
      currency: parsed.data.currency || business.currency,
    });

    res.status(201).json({
      storageMode: getStorageMode(),
      campaign,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

apiRouter.get('/campaigns', async (req: Request, res: Response) => {
  try {
    const businessId = typeof req.query.businessId === 'string' ? req.query.businessId : undefined;
    const campaigns = await listCampaigns(businessId);
    const outcomes = await listOutcomes(businessId);
    const recommendations = await listRecommendations(businessId);

    const outcomeMap = new Map(outcomes.map((o) => [o.campaignId, o]));
    const recMap = new Map<string, number>();
    for (const r of recommendations) {
      recMap.set(r.campaignId, (recMap.get(r.campaignId) || 0) + 1);
    }

    const enriched = campaigns.map((c) => ({
      ...c,
      outcome: outcomeMap.get(c.campaignId) || null,
      recommendationsCount: recMap.get(c.campaignId) || 0,
    }));

    res.json({
      storageMode: getStorageMode(),
      campaigns: enriched,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

apiRouter.get('/campaigns/:id', async (req: Request, res: Response) => {
  try {
    const campaignId = String(req.params.id);
    const campaign = await getCampaignById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: `Campaign "${campaignId}" not found.` });
    }
    const [business, outcome, recommendations] = await Promise.all([
      getBusinessById(campaign.businessId),
      getOutcomeByCampaignId(campaign.campaignId),
      listRecommendations(campaign.businessId, campaign.campaignId),
    ]);

    res.json({
      storageMode: getStorageMode(),
      business,
      campaign,
      outcome,
      recommendations,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// 5. AI Decision Analysis (Hindsight Recall -> Reflect -> Groq Recommend)
apiRouter.post('/analyze', async (req: Request, res: Response) => {
  try {
    const parsed = AnalyzeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const recommendation = await analyzeCampaignWithHindsightAndGroq(parsed.data.campaignId);
    res.json({
      storageMode: getStorageMode(),
      recommendation,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// 6. Outcome Submission (MongoDB + Hindsight Retain)
apiRouter.post('/outcome', async (req: Request, res: Response) => {
  try {
    const parsed = OutcomeInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const result = await recordCampaignOutcomeAndRetain(parsed.data);
    res.status(201).json({
      storageMode: getStorageMode(),
      ...result,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// 7. Hindsight Memory Explorer & Recall
apiRouter.get('/memories', async (req: Request, res: Response) => {
  try {
    const businessId = typeof req.query.businessId === 'string' ? req.query.businessId : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const business = await getBusinessById(businessId);
    if (!business) {
      return res.status(404).json({ error: 'No business profile found.' });
    }

    const [hindsightList, outcomes, recommendations] = await Promise.all([
      listBankMemories(business.hindsightBankId, { limit: 50, q }),
      listOutcomes(business.businessId),
      listRecommendations(business.businessId),
    ]);

    res.json({
      storageMode: getStorageMode(),
      bankId: business.hindsightBankId,
      hindsight: hindsightList,
      outcomeAuditLog: outcomes,
      storedReflections: recommendations.map((r) => ({
        recommendationId: r.recommendationId,
        campaignId: r.campaignId,
        title: r.businessRequirements.title,
        recalledCount: r.recalledMemories.length,
        reflectionText: r.hindsightReflection.text,
        basedOnFacts: r.hindsightReflection.basedOnFacts,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

apiRouter.post('/memory/recall', async (req: Request, res: Response) => {
  try {
    const parsed = MemoryRecallSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const business = await getBusinessById(parsed.data.businessId);
    if (!business) {
      return res.status(404).json({ error: 'Business profile not found.' });
    }

    const recallResult = await recallCampaignMemories(
      business.hindsightBankId,
      parsed.data.query,
      { budget: parsed.data.budget }
    );
    res.json(recallResult);
  } catch (err) {
    handleRouteError(res, err);
  }
});

apiRouter.post('/memory/reflect', async (req: Request, res: Response) => {
  try {
    const parsed = MemoryReflectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const business = await getBusinessById(parsed.data.businessId);
    if (!business) {
      return res.status(404).json({ error: 'Business profile not found.' });
    }

    const reflectResult = await reflectOnCampaigns(
      business.hindsightBankId,
      parsed.data.query,
      parsed.data.context
    );
    res.json(reflectResult);
  } catch (err) {
    handleRouteError(res, err);
  }
});

// 8. Insights
apiRouter.get('/insights', async (req: Request, res: Response) => {
  try {
    const businessId = typeof req.query.businessId === 'string' ? req.query.businessId : undefined;
    const insights = await buildBusinessInsights(businessId);
    res.json({
      storageMode: getStorageMode(),
      ...insights,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

// 9. Demo Seed & Reset
apiRouter.post('/demo/seed', async (_req: Request, res: Response) => {
  try {
    const seeded = await seedDemoAndSyncHindsight();
    res.json({
      storageMode: getStorageMode(),
      ...seeded,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});

apiRouter.post('/demo/reset', async (_req: Request, res: Response) => {
  try {
    await resetFreshBiteDemo();
    const seeded = await seedDemoAndSyncHindsight();
    res.json({
      storageMode: getStorageMode(),
      reset: true,
      ...seeded,
    });
  } catch (err) {
    handleRouteError(res, err);
  }
});
