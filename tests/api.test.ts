import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import { apiRouter } from '../server/routes/api';
import { seedDemoAndSyncHindsight } from '../server/services/decisionEngine';
import { connectMongoDB } from '../server/integrations/mongodb';

let server: http.Server;
let baseUrl: string;
let createdCampaignId: string;

test.before(async () => {
  await connectMongoDB();
  await seedDemoAndSyncHindsight();

  const app = express();
  app.use(express.json());
  app.use('/api', apiRouter);

  server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('GET /api/health returns service ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { status: string; service: string };
  assert.equal(body.status, 'ok');
  assert.equal(body.service, 'TRACEWISE AI API');
});

test('GET /api/health/integrations reports honest integration states', async () => {
  const res = await fetch(`${baseUrl}/api/health/integrations`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as {
    mongodb: { configured: boolean; connected: boolean };
    hindsight: { configured: boolean; connected: boolean };
    groq: { configured: boolean; connected: boolean };
  };
  assert.equal(typeof body.mongodb.connected, 'boolean');
  assert.equal(typeof body.hindsight.connected, 'boolean');
  assert.equal(typeof body.groq.connected, 'boolean');
});

test('GET /api/business returns seeded FreshBite Foods business', async () => {
  const res = await fetch(`${baseUrl}/api/business`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { business: { businessId: string; name: string } };
  assert.equal(body.business.businessId, 'biz_freshbite_foods');
  assert.equal(body.business.name, 'FreshBite Foods');
});

test('POST /api/business validates required inputs', async () => {
  const res = await fetch(`${baseUrl}/api/business`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A' }),
  });
  assert.equal(res.status, 400);
});

test('POST /api/campaign creates Campaign 2 and GET /api/campaigns/:id retrieves it', async () => {
  const createRes = await fetch(`${baseUrl}/api/campaign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      businessId: 'biz_freshbite_foods',
      title: 'Automated Test Campaign 2 — Search + Social',
      platforms: ['Instagram', 'Google Ads'],
      budget: 30000,
      objective: 'Increase sales',
      targetAudience: 'Urban working professionals',
      durationDays: 30,
    }),
  });
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()) as { campaign: { campaignId: string; budget: number } };
  assert.ok(created.campaign.campaignId);
  assert.equal(created.campaign.budget, 30000);
  createdCampaignId = created.campaign.campaignId;

  const detailRes = await fetch(`${baseUrl}/api/campaigns/${createdCampaignId}`);
  assert.equal(detailRes.status, 200);
  const detail = (await detailRes.json()) as { campaign: { title: string } };
  assert.equal(detail.campaign.title, 'Automated Test Campaign 2 — Search + Social');
});

test('POST /api/analyze respects real integration credentials (no fake fallback)', async () => {
  const res = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ campaignId: createdCampaignId }),
  });

  if (!process.env.HINDSIGHT_API_KEY || !process.env.GROQ_API_KEY) {
    assert.equal(res.status, 503);
    const body = (await res.json()) as { code: string };
    assert.equal(body.code, 'INTEGRATION_NOT_CONFIGURED');
  } else {
    assert.equal(res.status, 200);
    const body = (await res.json()) as { recommendation: { aiRecommendation: unknown } };
    assert.ok(body.recommendation.aiRecommendation);
  }
});

test('POST /api/outcome computes ROI and handles Hindsight retain honestly', async () => {
  const res = await fetch(`${baseUrl}/api/outcome`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      campaignId: createdCampaignId,
      actualSales: 66000,
      actualSpend: 30000,
      leadsGenerated: 240,
      conversions: 110,
      outcomeStatus: 'successful',
      customerFeedback: 'Google Search drove direct lunch orders.',
      lessonsLearned: 'Pair search intent with retargeting rather than broad cold reels.',
    }),
  });
  assert.equal(res.status, 201);
  const body = (await res.json()) as {
    outcome: { roiPercent: number; outcomeStatus: string };
    hindsightRetain: { retained: boolean; error: string | null };
  };
  assert.equal(body.outcome.roiPercent, 120);
  assert.equal(body.outcome.outcomeStatus, 'successful');
  if (!process.env.HINDSIGHT_API_KEY) {
    assert.equal(body.hindsightRetain.retained, false);
    assert.ok(body.hindsightRetain.error);
  } else {
    assert.equal(body.hindsightRetain.retained, true);
  }
});

test('GET /api/memories and GET /api/insights return structured data', async () => {
  const [memRes, insRes] = await Promise.all([
    fetch(`${baseUrl}/api/memories?businessId=biz_freshbite_foods`),
    fetch(`${baseUrl}/api/insights?businessId=biz_freshbite_foods`),
  ]);
  assert.equal(memRes.status, 200);
  assert.equal(insRes.status, 200);

  const memBody = (await memRes.json()) as { bankId: string; outcomeAuditLog: unknown[] };
  const insBody = (await insRes.json()) as {
    summary: { totalCampaigns: number; completedCampaigns: number };
  };

  assert.equal(memBody.bankId, 'tracewise-biz_freshbite_foods');
  assert.ok(memBody.outcomeAuditLog.length >= 2);
  assert.ok(insBody.summary.totalCampaigns >= 2);
  assert.ok(insBody.summary.completedCampaigns >= 2);
});

test('POST /api/memory/recall validates empty queries and missing secrets', async () => {
  const badRes = await fetch(`${baseUrl}/api/memory/recall`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: '' }),
  });
  assert.equal(badRes.status, 400);

  const recallRes = await fetch(`${baseUrl}/api/memory/recall`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      businessId: 'biz_freshbite_foods',
      query: 'Instagram campaign budget',
    }),
  });
  if (!process.env.HINDSIGHT_API_KEY) {
    assert.equal(recallRes.status, 503);
  } else {
    assert.equal(recallRes.status, 200);
  }
});

test('getEnvConfig safely recovers when API keys are pasted into GROQ_MODEL or HINDSIGHT_BASE_URL', async () => {
  const { getEnvConfig } = await import('../server/config/env');
  const prevModel = process.env.GROQ_MODEL;
  const prevUrl = process.env.HINDSIGHT_BASE_URL;
  const prevGroqKey = process.env.GROQ_API_KEY;
  const prevHsKey = process.env.HINDSIGHT_API_KEY;

  try {
    process.env.GROQ_API_KEY = '';
    process.env.GROQ_MODEL = 'gsk_test_misplaced_key_value';
    process.env.HINDSIGHT_API_KEY = '';
    process.env.HINDSIGHT_BASE_URL = 'hsk_test_misplaced_hindsight_key';

    const cfg = getEnvConfig();
    assert.equal(cfg.groqModel, 'llama-3.3-70b-versatile');
    assert.equal(cfg.groqApiKey, 'gsk_test_misplaced_key_value');
    assert.equal(cfg.hindsightBaseUrl, 'https://api.hindsight.vectorize.io');
    assert.equal(cfg.hindsightApiKey, 'hsk_test_misplaced_hindsight_key');
  } finally {
    process.env.GROQ_MODEL = prevModel;
    process.env.HINDSIGHT_BASE_URL = prevUrl;
    process.env.GROQ_API_KEY = prevGroqKey;
    process.env.HINDSIGHT_API_KEY = prevHsKey;
  }
});
