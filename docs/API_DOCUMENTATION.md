# TRACEWISE AI — REST API Documentation

Base URL: `/api`

---

## Health & Integration Diagnostics

### `GET /api/health`
Returns server liveness and current storage mode (`mongodb_atlas` or `ephemeral_preview`).

### `GET /api/health/integrations`
Performs live checks against:
- **MongoDB Atlas** (`ping()`)
- **Hindsight AI** (`client.getVersion()`)
- **Groq API** (`client.models.list()`)

---

## Business Profile

### `GET /api/business`
Query params: `?businessId=...` (optional). Returns active business and list of all businesses.

### `POST /api/business`
Creates or updates an SMB profile and syncs its Hindsight memory bank (`createBank`).
```json
{
  "name": "FreshBite Foods",
  "industry": "Healthy Meal Bowls",
  "location": "Bengaluru, India",
  "targetAudience": "Working professionals aged 24-40",
  "primaryProducts": "Quinoa Bowls, Meal Subscriptions",
  "monthlyMarketingBudget": 100000,
  "currency": "INR"
}
```

---

## Campaigns

### `POST /api/campaign`
Creates a new campaign record (`201 Created`).
```json
{
  "businessId": "biz_freshbite_foods",
  "title": "FreshBite Q2 Recovery",
  "platforms": ["Instagram", "Google Ads"],
  "budget": 30000,
  "objective": "Increase sales",
  "targetAudience": "Urban professionals searching for healthy lunch",
  "durationDays": 30
}
```

### `GET /api/campaigns`
Query params: `?businessId=...`. Returns all campaigns enriched with outcome and recommendation counts.

### `GET /api/campaigns/:id`
Returns `{ business, campaign, outcome, recommendations }` for a specific campaign.

---

## AI Decision Analysis

### `POST /api/analyze`
Executes `ensureBusinessBank` → `Hindsight recall()` → `Hindsight reflect()` → `Groq generateCampaignRecommendation()` → persists to `recommendation_history`.
```json
{
  "campaignId": "cmp_..."
}
```
Returns `503 INTEGRATION_NOT_CONFIGURED` if `HINDSIGHT_API_KEY` or `GROQ_API_KEY` is missing.

---

## Outcome Submission & Memory Retention

### `POST /api/outcome`
Saves actual results to `campaign_outcomes`, computes `roiPercent`, marks campaign `completed`, and calls `Hindsight retain()`.
```json
{
  "campaignId": "cmp_...",
  "actualSales": 68000,
  "actualSpend": 30000,
  "leadsGenerated": 320,
  "conversions": 140,
  "outcomeStatus": "successful",
  "customerFeedback": "Google Search captured high-intent lunch orders.",
  "lessonsLearned": "Split 65% search capture + 35% Instagram retargeting."
}
```

---

## Hindsight Memory & Insights

- `GET /api/memories?businessId=...&q=...` — Lists Hindsight bank units (`listMemories`) + stored reflection audit log.
- `POST /api/memory/recall` — Runs `client.recall(bankId, query, { budget })`.
- `POST /api/memory/reflect` — Runs `client.reflect(bankId, query, { includeFacts: true })`.
- `GET /api/insights?businessId=...` — Aggregated KPI metrics, timeline, platform breakdown, and lessons log.
- `POST /api/demo/seed` / `POST /api/demo/reset` — Seeds or resets the FreshBite Foods baseline demo.
