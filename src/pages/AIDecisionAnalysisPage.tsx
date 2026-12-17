import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, ArrowRight, Brain, CheckCircle2, Play } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';
import type { Business, Campaign, CampaignOutcome, RecommendationHistory } from '../types/api';
import { formatCurrency, formatDate } from '../utils/format';
import { ProvenanceLabel } from '../components/ProvenanceLabel';

export default function AIDecisionAnalysisPage() {
  const { campaignId } = useParams<{ campaignId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { activeBusiness } = useWorkspace();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedId, setSelectedId] = useState<string>(campaignId || '');
  const [business, setBusiness] = useState<Business | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [outcome, setOutcome] = useState<CampaignOutcome | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationHistory[]>([]);

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<{ message: string; missingSecret?: string } | null>(null);
  const autoRanRef = useRef(false);

  useEffect(() => {
    let active = true;
    async function loadList() {
      try {
        const res = await api.getCampaigns(activeBusiness?.businessId);
        if (!active) return;
        setCampaigns(res.campaigns);
        if (!campaignId && res.campaigns.length > 0) {
          const planned = res.campaigns.find((c) => c.status !== 'completed') || res.campaigns[0];
          setSelectedId(planned.campaignId);
        }
      } catch {
        // handled on detail load
      }
    }
    loadList();
    return () => {
      active = false;
    };
  }, [activeBusiness?.businessId, campaignId]);

  useEffect(() => {
    if (campaignId) {
      setSelectedId(campaignId);
    }
  }, [campaignId]);

  const loadDetail = async (id: string) => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const detail = await api.getCampaignDetail(id);
      setBusiness(detail.business);
      setCampaign(detail.campaign);
      setOutcome(detail.outcome);
      setRecommendations(detail.recommendations);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail(selectedId);
  }, [selectedId]);

  const runAnalysis = async (idToRun = selectedId) => {
    if (!idToRun) return;
    setAnalyzing(true);
    setError(null);
    try {
      const res = await api.analyzeCampaign(idToRun);
      setRecommendations((prev) => [res.recommendation, ...prev]);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    if (
      searchParams.get('autorun') === '1' &&
      !autoRanRef.current &&
      selectedId &&
      !loading &&
      recommendations.length === 0 &&
      !analyzing &&
      !error
    ) {
      autoRanRef.current = true;
      runAnalysis(selectedId);
    }
  }, [searchParams, selectedId, loading, recommendations.length, analyzing, error]);

  const latest = recommendations[0] || null;
  const currency = campaign?.currency || business?.currency || 'INR';

  return (
    <div className="space-y-6">
      {/* Selector & Run Action */}
      <div className="flex flex-col gap-4 rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <label
            htmlFor="analysis-campaign-select"
            className="mb-1.5 block text-xs font-medium text-[#646175] dark:text-[#A6A3B8]"
          >
            Select Campaign to Analyze
          </label>
          <select
            id="analysis-campaign-select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              navigate(`/analysis/${e.target.value}`);
            }}
            className="w-full max-w-xl rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm font-medium text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          >
            {campaigns.length === 0 ? (
              <option value="">No campaigns available</option>
            ) : (
              campaigns.map((c) => (
                <option key={c.campaignId} value={c.campaignId}>
                  {c.title} ({formatCurrency(c.budget, c.currency)} · {c.platforms.join(' + ')})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {campaign && !outcome ? (
            <Link
              to={`/outcomes?campaignId=${campaign.campaignId}`}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DFD8C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E1850] transition-colors hover:bg-[#FAF8F4] dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#F3EFE6] dark:hover:bg-[#20294E]"
            >
              Submit Actual Outcome
            </Link>
          ) : null}
          <button
            type="button"
            disabled={!selectedId || analyzing}
            onClick={() => runAnalysis(selectedId)}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#2A226B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] disabled:opacity-60 dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
          >
            <Play className="h-3.5 w-3.5" />
            {analyzing ? 'Recalling & Analyzing...' : 'Run Hindsight + Groq Analysis'}
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
            <div>
              <p className="font-semibold">Decision Analysis Blocked</p>
              <p className="mt-1 text-xs leading-relaxed">{error.message}</p>
              {error.missingSecret ? (
                <Link
                  to="/settings"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 underline dark:text-rose-300"
                >
                  Open Integration Settings & Secret Instructions
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="h-48 animate-pulse rounded-lg border border-[#E5DFD2] bg-white dark:border-[#222947] dark:bg-[#11162B]" />
      ) : campaign ? (
        <>
          {/* Current Requirements (User Input / Sample) */}
          <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
            <ProvenanceLabel
              kind={campaign.dataOrigin === 'sample_demo' ? 'sample_demo' : 'user_entered'}
              extra={`Campaign ID: ${campaign.campaignId}`}
            />
            <h2 className="mt-1 font-display text-lg font-semibold text-[#141133] dark:text-[#F8F3E9]">
              {campaign.title}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#EFEAE0] pt-4 text-xs sm:grid-cols-4 dark:border-[#1E2540]">
              <div>
                <p className="text-[#646175] dark:text-[#A6A3B8]">Platforms</p>
                <p className="mt-1 font-medium text-[#141133] dark:text-white">
                  {campaign.platforms.join(' + ')}
                </p>
              </div>
              <div>
                <p className="text-[#646175] dark:text-[#A6A3B8]">Planned Budget</p>
                <p className="mt-1 font-mono font-semibold tabular-nums text-[#141133] dark:text-[#E5B85C]">
                  {formatCurrency(campaign.budget, currency)}
                </p>
              </div>
              <div>
                <p className="text-[#646175] dark:text-[#A6A3B8]">Objective</p>
                <p className="mt-1 font-medium text-[#141133] dark:text-white">
                  {campaign.objective}
                </p>
              </div>
              <div>
                <p className="text-[#646175] dark:text-[#A6A3B8]">Duration</p>
                <p className="mt-1 font-mono tabular-nums text-[#141133] dark:text-white">
                  {campaign.durationDays} days
                </p>
              </div>
            </div>
            {campaign.notes ? (
              <p className="mt-4 text-xs leading-relaxed text-[#646175] dark:text-[#A6A3B8]">
                Notes: {campaign.notes}
              </p>
            ) : null}
          </div>

          {/* Recorded Outcome if already completed */}
          {outcome ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/20">
              <ProvenanceLabel
                kind={outcome.dataOrigin === 'sample_demo' ? 'sample_demo' : 'actual_result'}
                extra={formatDate(outcome.submittedAt)}
              />
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
                <h3 className="font-display text-base font-semibold text-[#141133] dark:text-white">
                  Actual Recorded Result: {outcome.outcomeStatus.toUpperCase()}
                </h3>
                <p className="font-mono text-sm font-semibold tabular-nums text-[#141133] dark:text-white">
                  Actual Sales: {formatCurrency(outcome.actualSales, currency)} · ROI {outcome.roiPercent}%
                </p>
              </div>
              <p className="mt-2 text-sm text-[#3D3B4F] dark:text-[#D1CEDE]">
                <span className="font-semibold">Lesson Learned:</span> {outcome.lessonsLearned}
              </p>
              <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
                Hindsight Retention:{' '}
                {outcome.hindsightRetained
                  ? `Retained (${outcome.hindsightDocumentId || 'synced'})`
                  : outcome.hindsightError || 'Pending Hindsight sync'}
              </p>
            </div>
          ) : null}

          {/* Latest AI Analysis Pipeline Result */}
          {latest ? (
            <div className="space-y-6">
              {/* Step 1 & 2: Hindsight Recall + Reflect */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
                  <ProvenanceLabel
                    kind="hindsight_memory"
                    extra={`${latest.recalledMemories.length} retrieved`}
                  />
                  <h3 className="mt-1 font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
                    01. Recalled Past Experiences
                  </h3>
                  <div className="mt-4 space-y-3">
                    {latest.recalledMemories.length > 0 ? (
                      latest.recalledMemories.map((mem) => (
                        <div
                          key={mem.id}
                          className="border-b border-[#EFEAE0] pb-3 text-sm last:border-b-0 last:pb-0 dark:border-[#1E2540]"
                        >
                          <p className="text-xs font-medium text-[#646175] dark:text-[#A6A3B8]">
                            {mem.type || 'experience'} {mem.occurredAt ? `· ${formatDate(mem.occurredAt)}` : ''}
                          </p>
                          <p className="mt-1 leading-relaxed text-[#272440] dark:text-[#E6E2D8]">
                            {mem.text}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-[#646175] dark:text-[#A6A3B8]">
                        No prior memories were found in this Hindsight bank for this query.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
                  <ProvenanceLabel
                    kind="hindsight_reflection"
                    extra={`${latest.hindsightReflection.basedOnCount} source facts`}
                  />
                  <h3 className="mt-1 font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
                    02. Hindsight Pattern Reflection
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#3D3B4F] dark:text-[#D1CEDE]">
                    {latest.hindsightReflection.text}
                  </p>
                </div>
              </div>

              {/* Step 3: Groq Recommendation */}
              <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <ProvenanceLabel
                      kind="groq_prediction"
                      extra={`Model: ${latest.modelUsed} · ${formatDate(latest.createdAt)}`}
                    />
                    <h3 className="mt-1 font-display text-lg font-semibold text-[#141133] dark:text-[#F8F3E9]">
                      03. Evidence-Backed Campaign Recommendation
                    </h3>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#272440] dark:text-[#E6E2D8]">
                  {latest.aiRecommendation.executiveSummary}
                </p>

                <div className="mt-5 border-t border-[#EFEAE0] pt-5 dark:border-[#1E2540]">
                  <h4 className="font-display text-sm font-semibold text-[#141133] dark:text-[#F8F3E9]">
                    How Previous Experience Influenced This Decision
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#3D3B4F] dark:text-[#D1CEDE]">
                    {latest.aiRecommendation.howPastExperienceInfluencedThis}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs text-[#54516A] dark:text-[#A9A6BC]">
                    {latest.aiRecommendation.whyGenerated.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A226B] dark:text-[#E5B85C]" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Budget Allocation Chart + Table */}
                <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#EFEAE0] pt-6 lg:grid-cols-12 dark:border-[#1E2540]">
                  <div className="lg:col-span-5">
                    <h4 className="font-display text-sm font-semibold text-[#141133] dark:text-[#F8F3E9]">
                      Recommended Budget Split
                    </h4>
                    <div className="mt-3 h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <BarChart data={latest.aiRecommendation.budgetAllocation}>
                          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                          <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="amount" name={`Budget (${currency})`} fill="#D4A84F" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <h4 className="font-display text-sm font-semibold text-[#141133] dark:text-[#F8F3E9]">
                      Channel Allocation & Rationale
                    </h4>
                    <div className="mt-3 divide-y divide-[#EFEAE0] dark:divide-[#1E2540]">
                      {latest.aiRecommendation.budgetAllocation.map((b, idx) => (
                        <div key={idx} className="py-3 first:pt-0">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-semibold text-[#141133] dark:text-white">
                              {b.platform}
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-[#2A226B] dark:text-[#E5B85C]">
                              {formatCurrency(b.amount, currency)} ({b.percentage}%)
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#54516A] dark:text-[#A9A6BC]">
                            {b.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Predicted Outcomes & Risk Analysis */}
                <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#EFEAE0] pt-6 lg:grid-cols-2 dark:border-[#1E2540]">
                  <div>
                    <ProvenanceLabel kind="groq_prediction" extra="Projected Range (Not Actual)" />
                    <h4 className="mt-1 font-display text-sm font-semibold text-[#141133] dark:text-[#F8F3E9]">
                      Expected Outcomes & Next Steps
                    </h4>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#646175] dark:text-[#A6A3B8]">Projected Sales</dt>
                        <dd className="font-mono font-medium tabular-nums text-[#141133] dark:text-[#E5B85C]">
                          {latest.aiRecommendation.expectedOutcomes.estimatedSalesRange}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#646175] dark:text-[#A6A3B8]">Projected ROI</dt>
                        <dd className="font-mono font-medium tabular-nums text-[#141133] dark:text-white">
                          {latest.aiRecommendation.expectedOutcomes.estimatedRoiRange}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#646175] dark:text-[#A6A3B8]">Primary KPI</dt>
                        <dd className="font-medium text-[#141133] dark:text-white">
                          {latest.aiRecommendation.expectedOutcomes.primarySuccessMetric}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2 text-xs text-[#646175] dark:text-[#A6A3B8]">
                      {latest.aiRecommendation.expectedOutcomes.predictionDisclaimer}
                    </p>
                    <ol className="mt-4 list-decimal space-y-1.5 pl-4 text-xs text-[#3D3B4F] dark:text-[#D1CEDE]">
                      {latest.aiRecommendation.actionSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-display text-sm font-semibold text-[#141133] dark:text-[#F8F3E9]">
                      Risk Analysis & Historical Mitigations
                    </h4>
                    <div className="mt-3 space-y-3">
                      {latest.aiRecommendation.riskAnalysis.map((r, idx) => (
                        <div
                          key={idx}
                          className="border-b border-[#EFEAE0] pb-3 last:border-b-0 dark:border-[#1E2540]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#141133] dark:text-white">
                              {r.risk}
                            </p>
                            <span
                              className={`text-xs font-medium uppercase ${
                                r.severity === 'high'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : r.severity === 'medium'
                                    ? 'text-[#9A6B16] dark:text-[#E5B85C]'
                                    : 'text-[#646175]'
                              }`}
                            >
                              {r.severity} risk
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
                            Precedent: {r.historicalPrecedent}
                          </p>
                          <p className="mt-1 text-xs text-[#3D3B4F] dark:text-[#D1CEDE]">
                            Mitigation: {r.mitigation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#E5DFD2] bg-white p-10 text-center dark:border-[#222947] dark:bg-[#11162B]">
              <Brain className="mx-auto h-8 w-8 text-[#2A226B] dark:text-[#E5B85C]" />
              <h3 className="mt-3 font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
                Ready for Hindsight Recall, Reflection & Groq Recommendation
              </h3>
              <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#54516A] dark:text-[#A9A6BC]">
                Click &ldquo;Run Hindsight + Groq Analysis&rdquo; to retrieve relevant past campaign
                memories, synthesize lessons via Hindsight Reflect, and generate an evidence-backed
                budget strategy.
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-[#E5DFD2] bg-white p-10 text-center text-sm text-[#646175] dark:border-[#222947] dark:bg-[#11162B] dark:text-[#A6A3B8]">
          Select or create a campaign to run AI Decision Analysis.
        </div>
      )}
    </div>
  );
}
