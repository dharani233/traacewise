# TRACEWISE AI — System Architecture

## 1. Runtime Topology

TRACEWISE AI runs as a unified full-stack Node.js + Express + Vite application on port `3000` (`server.ts`):

- **Client Layer (`src/`)**: React 19 + TypeScript SPA styled with Tailwind CSS v4, communicating exclusively with internal `/api/*` routes via Axios. No API keys or secrets ever enter browser bundles.
- **API & Orchestration Layer (`server/`)**: Express.js router (`server/routes/api.ts`) with Zod request validation (`server/utils/validation.ts`) orchestrating `decisionEngine.ts` and `dataStore.ts`.
- **Persistent Memory Engine (`server/integrations/hindsight.ts`)**: Official `@vectorize-io/hindsight-client` communicating with Hindsight Cloud or self-hosted Hindsight server.
- **Inference Engine (`server/integrations/groq.ts`)**: Official `groq-sdk` calling `llama-3.3-70b-versatile` with strict JSON output schemas and rate-limit handling.
- **Application Database (`server/integrations/mongodb.ts`)**: MongoDB Atlas via Mongoose storing structured relational records.

---

## 2. MongoDB Atlas Collections

| Collection | Model File | Purpose |
| :--- | :--- | :--- |
| `businesses` | `server/models/Business.ts` | SMB profiles, currency, monthly budget, and mapped `hindsightBankId` |
| `campaigns` | `server/models/Campaign.ts` | Planned and completed campaigns with platforms, budget, and `dataOrigin` |
| `campaign_outcomes` | `server/models/CampaignOutcome.ts` | Actual sales, spend, computed ROI %, customer feedback, lessons, and Hindsight retain receipt |
| `recommendation_history` | `server/models/RecommendationHistory.ts` | Full audit trail of user inputs, recalled Hindsight memories, reflection synthesis, and Groq recommendation |

### Clear Separation of Responsibilities
- **MongoDB Atlas** stores structured business records, campaign metadata, numeric outcomes, and recommendation audit trails.
- **Hindsight AI** is the sole persistent-memory and reflection engine (`retain`, `recall`, `reflect`). MongoDB is never used as a substitute for Hindsight memory operations.

---

## 3. Security Controls

- All secrets (`GROQ_API_KEY`, `HINDSIGHT_API_KEY`, `MONGODB_URI`) are accessed strictly via `process.env` on the server.
- Strict Zod schemas validate all POST payloads before touching MongoDB, Hindsight, or Groq.
- MongoDB queries construct explicit filter fields (`{ businessId }`, `{ campaignId }`) to prevent NoSQL operator injection.
- Security response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`) are applied globally.
