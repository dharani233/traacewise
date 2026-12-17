# Hindsight AI Persistent Memory Workflow

TRACEWISE AI implements persistent business learning without modifying LLM model weights. All memory operations execute through `@vectorize-io/hindsight-client` in `server/integrations/hindsight.ts`.

## The 6-Stage Loop

1. **RETAIN (`client.retain`)**
   - Triggered whenever a campaign outcome is submitted (`POST /api/outcome`) or when the FreshBite baseline is synced (`POST /api/demo/seed`).
   - Encodes structured narrative context: platforms, planned vs. actual spend, actual sales, ROI %, outcome classification, customer feedback, and lessons learned.
   - Tagged with `marketing-campaign`, `outcome:<status>`, `origin:<sample_demo|user_entered>`, and `platform:<name>`.

2. **RECALL (`client.recall`)**
   - Triggered before every new recommendation (`POST /api/analyze`) and interactively in Memory Explorer (`POST /api/memory/recall`).
   - Queries the business's isolated `hindsightBankId` using multi-strategy TEMPR retrieval (`includeEntities: true`, `includeSourceFacts: true`).

3. **REFLECT (`client.reflect`)**
   - Triggered during `POST /api/analyze` and interactively in Learning Insights (`POST /api/memory/reflect`).
   - Synthesizes cross-campaign patterns, mistakes to avoid, and channel evidence with `includeFacts: true` so source memories are cited transparently.

4. **RECOMMEND (`Groq API`)**
   - Passes Business Profile + User Campaign Requirements + Recalled Memories + Hindsight Reflection to `llama-3.3-70b-versatile`.
   - Produces structured budget splits, risks with historical precedents, and explicit explanations of how past outcomes shaped the recommendation.

5. **LEARN (`POST /api/outcome`)**
   - Accepts real-world campaign outcomes from the user after execution.

6. **IMPROVE**
   - Campaign 3 and all subsequent analyses automatically recall and reflect on Campaign 1 + Campaign 2 + every newly retained experience.
