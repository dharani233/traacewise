# TRACEWISE AI

**Learn from Every Decision. Never Repeat the Same Mistake.**

TRACEWISE AI is a full-stack business decision intelligence agent built for small and medium businesses (SMBs) focusing on marketing campaign decision intelligence. Powered by **Hindsight AI** persistent memory, **Groq** inference (`llama-3.3-70b-versatile`), and **MongoDB Atlas**, TRACEWISE AI remembers past campaign budgets, strategies, and actual revenue outcomes—recalling and reflecting on them before generating every new campaign recommendation.

---

## Problem Statement

Small and medium businesses repeatedly waste marketing budgets because previous campaign learnings are lost across disconnected spreadsheets and ad dashboards. Teams forget:
- What budgets failed on which platforms.
- Why specific campaigns failed to convert.
- Customer objections and market responses.
- Which channel splits actually produced positive ROI.

## Solution

TRACEWISE AI enforces a closed-loop persistent memory architecture:

```
RETAIN  →  RECALL  →  REFLECT  →  RECOMMEND  →  LEARN  →  IMPROVE
```

Rather than retraining model weights, TRACEWISE AI compounds operational intelligence through outcome-grounded persistent memory in Hindsight AI memory banks.

---

## Core Features (10 Complete Pages)

1. **Landing Page (`/`)**: Executive overview, closed-loop memory mechanism, FreshBite Foods case study, and Band AI Desktop workflow.
2. **Dashboard (`/dashboard`)**: Live KPIs (campaigns, decisions, wins/losses, budget vs. actual sales), Recharts visualizations, and learning activity feed.
3. **Business Profile (`/business`)**: SMB profile editor mapped to an isolated per-business Hindsight memory bank (`createBank`).
4. **Create Campaign (`/campaigns/new`)**: Multi-platform campaign builder with one-click FreshBite Campaign 2 & Campaign 3 presets.
5. **AI Decision Analysis (`/analysis`)**: Displays User Inputs, Recalled Hindsight Memories, Hindsight Reflection synthesis, Groq budget split, risk analysis, and why-this-was-recommended provenance.
6. **Campaign History (`/campaigns`)**: Filterable ledger of sample demo and user-entered campaigns with ROI and Hindsight retention status.
7. **Memory Explorer (`/memories`)**: Live Hindsight `recall()` query console, `listMemories()` inspector, and outcome retention audit log.
8. **Learning Insights (`/insights`)**: Cross-campaign ROI progression chart, platform performance ledger, and interactive Hindsight `reflect()` console.
9. **Outcome Submission (`/outcomes`)**: Record actual sales, spend, leads, conversions, feedback, and lessons—retaining the new experience into Hindsight (`retain()`).
10. **Settings (`/settings`)**: Live integration health diagnostics (MongoDB Atlas, Hindsight AI, Groq API), Light/Dark theme switch, and FreshBite demo controls.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router, Recharts, Axios, Framer Motion, Lucide React
- **Backend**: Node.js, Express.js, Zod validation (`server.ts` + `server/`)
- **Persistent Memory**: `@vectorize-io/hindsight-client` (Hindsight AI `createBank`, `retain`, `recall`, `reflect`, `listMemories`, `getVersion`)
- **AI Inference**: `groq-sdk` (`llama-3.3-70b-versatile`)
- **Database**: MongoDB Atlas via Mongoose (`businesses`, `campaigns`, `campaign_outcomes`, `recommendation_history`)

---

## Environment Configuration (Google AI Studio Secrets)

Configure these server-side environment variables in **Google AI Studio → Settings → Secrets** (never paste keys in chat or commit `.env` files):

| Variable | Purpose | Default / Example |
| :--- | :--- | :--- |
| `GROQ_API_KEY` | Server-side Groq inference authentication | *(Required for `/api/analyze`)* |
| `GROQ_MODEL` | Groq production model ID | `llama-3.3-70b-versatile` |
| `HINDSIGHT_API_KEY` | Hindsight Cloud / Server bearer token | *(Required for Retain/Recall/Reflect)* |
| `HINDSIGHT_BASE_URL` | Hindsight API endpoint | `https://api.hindsight.vectorize.io` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |

> **Honest Degradation**: When any secret is unset, `/api/health/integrations` and the Settings page transparently report the exact missing secret without faking memory recall or AI completions. Business/campaign preview flows remain inspectable using clearly labeled ephemeral preview storage until `MONGODB_URI` is provided.

---

## Hindsight Integration

TRACEWISE AI uses the official `@vectorize-io/hindsight-client` TypeScript SDK inside `server/integrations/hindsight.ts`:

- **`ensureBusinessBank()`**: Calls `client.createBank(bankId, { name, background, retainMission, reflectMission, enableObservations: true })`.
- **`retainCampaignOutcome()`**: Calls `client.retain(bankId, narrative, { timestamp, context, documentId, tags, metadata })` whenever an actual outcome is recorded.
- **`recallCampaignMemories()`**: Calls `client.recall(bankId, query, { budget, maxTokens, includeEntities: true, includeSourceFacts: true })` before recommendation generation.
- **`reflectOnCampaigns()`**: Calls `client.reflect(bankId, query, { context, budget: 'mid', includeFacts: true })` to synthesize cross-campaign patterns and mistakes.
- **`listBankMemories()`**: Calls `client.listMemories(bankId, { limit, q })` for the Memory Explorer UI.

See [`docs/HINDSIGHT_WORKFLOW.md`](docs/HINDSIGHT_WORKFLOW.md) for full details.

---

## Band AI Desktop Integration (Mandatory Requirement)

**Band Desktop** (formerly *Jam*, documented at [docs.band.ai](https://docs.band.ai)) is the desktop collaboration client for **Band (`band.ai`)** that connects local coding agents running on a developer's machine into shared workspace rooms.

### How TRACEWISE AI Uses Band AI Desktop
Band Desktop acts as the local multi-agent engineering control plane during hackathon development, QA verification, and live demo orchestration:
1. **Local Daemon & Readiness Check**: Install Band Desktop (macOS `.dmg` or Windows `.exe` from `band.ai`), sign in with your Band account, and run the built-in readiness check to initialize the Band CLI and background daemon.
2. **Workspace Room Coordination**: Connect local coding agents (such as Claude Code, Codex, Cursor, or Gemini CLI) to a Band Room pointed at this `TRACEWISE-AI` repository.
3. **Human-in-the-Loop Reviews via `@mentions`**: Use `@mentions` inside Band rooms to route backend API verification (`server/integrations/hindsight.ts`, `server/integrations/groq.ts`), automated test execution (`npm test`), and demo data seeding checks before presenting.

*Note: Band Desktop runs locally on macOS/Windows/Linux workstations alongside your local agents and is not embedded inside the browser preview.*

---

## Execution & Testing Commands

```bash
# Install dependencies
npm install

# Run full-stack development server (Express + Vite on port 3000)
npm run dev

# Type-check TypeScript
npm run lint

# Build production frontend bundle
npm run build

# Run automated backend API & workflow tests
npm test
```

---

## Documentation Index

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System architecture & database schemas
- [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md) — Complete REST API reference
- [`docs/HINDSIGHT_WORKFLOW.md`](docs/HINDSIGHT_WORKFLOW.md) — Hindsight Retain/Recall/Reflect lifecycle
- [`docs/DEMO_GUIDE.md`](docs/DEMO_GUIDE.md) — FreshBite Foods step-by-step walkthrough & 60-second hackathon script
