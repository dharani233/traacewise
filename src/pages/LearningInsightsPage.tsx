import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Sparkles } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';
import type { InsightsResponse } from '../types/api';
import { formatDate, formatRoi } from '../utils/format';
import { ProvenanceLabel } from '../components/ProvenanceLabel';

export default function LearningInsightsPage() {
  const { activeBusiness } = useWorkspace();
  const [insights, setInsights] = useState<InsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [question, setQuestion] = useState(
    'What marketing mistakes have we made and how should we split budget across Instagram and Google Ads?'
  );
  const [reflecting, setReflecting] = useState(false);
  const [reflectResult, setReflectResult] = useState<{
    text: string;
    basedOnFacts: Array<{ id?: string; text: string; type?: string }>;
  } | null>(null);
  const [reflectError, setReflectError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.getInsights(activeBusiness?.businessId);
        if (active) setInsights(res);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [activeBusiness?.businessId]);

  const handleReflect = async (e: React.FormEvent) => {
    e.preventDefault();
    setReflecting(true);
    setReflectError(null);
    try {
      const res = await api.reflectMemories({
        businessId: activeBusiness?.businessId,
        query: question,
      });
      setReflectResult({ text: res.text, basedOnFacts: res.basedOnFacts });
    } catch (err) {
      setReflectError(extractApiError(err).message);
    } finally {
      setReflecting(false);
    }
  };

  const roiData = (insights?.campaignTimeline || [])
    .filter((c) => c.roiPercent !== null)
    .map((c, idx) => ({
      step: `Campaign ${idx + 1}`,
      title: c.title,
      roiPercent: c.roiPercent,
    }));

  return (
    <div className="space-y-6">
      {/* Interactive Hindsight Reflect Query */}
      <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
        <ProvenanceLabel
          kind="hindsight_reflection"
          extra="Live Reasoning Over Accumulated Business Experience"
        />
        <h2 className="mt-1 font-display text-lg font-semibold text-[#141133] dark:text-[#F8F3E9]">
          Ask Hindsight to Reflect Across Past Campaigns
        </h2>
        <form onSubmit={handleReflect} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="flex-1 rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3.5 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
          <button
            type="submit"
            disabled={reflecting}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#2A226B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] disabled:opacity-60 dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {reflecting ? 'Reflecting...' : 'Run Hindsight Reflect'}
          </button>
        </form>

        {reflectError ? (
          <div className="mt-4 rounded-md border border-[#D4A84F]/50 bg-[#FDF7EA] p-3 text-xs text-[#4A320A] dark:border-[#C99738]/40 dark:bg-[#191528] dark:text-[#F4E3B8]">
            {reflectError}{' '}
            <Link to="/settings" className="font-semibold underline">
              Check Hindsight Setup
            </Link>
          </div>
        ) : null}

        {reflectResult ? (
          <div className="mt-5 border-t border-[#EFEAE0] pt-4 dark:border-[#1E2540]">
            <p className="whitespace-pre-line text-sm leading-relaxed text-[#272440] dark:text-[#E6E2D8]">
              {reflectResult.text}
            </p>
            {reflectResult.basedOnFacts.length > 0 ? (
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#646175] dark:text-[#A6A3B8]">
                  Source Facts Cited ({reflectResult.basedOnFacts.length})
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[#54516A] dark:text-[#A9A6BC]">
                  {reflectResult.basedOnFacts.map((f, i) => (
                    <li key={i}>• {f.text}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* ROI Progression & Platform Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B] lg:col-span-6">
          <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            Campaign ROI Progression (%)
          </h3>
          <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
            Tracks how outcome-based memory improves subsequent campaign returns
          </p>
          <div className="mt-4 h-64 w-full">
            {loading ? (
              <p className="text-sm text-[#646175]">Loading chart...</p>
            ) : roiData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[#646175] dark:text-[#A6A3B8]">
                Submit campaign outcomes to chart ROI progression.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart data={roiData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="step" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="roiPercent"
                    name="Actual ROI %"
                    stroke="#D4A84F"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B] lg:col-span-6">
          <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            Channel Performance Ledger
          </h3>
          <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
            Actual spend and attributed sales across platforms
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5DFD2] text-xs text-[#646175] dark:border-[#222947] dark:text-[#A6A3B8]">
                <tr>
                  <th className="pb-2">Platform</th>
                  <th className="pb-2 text-right">Campaigns</th>
                  <th className="pb-2 text-right">Wins / Losses</th>
                  <th className="pb-2 text-right">Sales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#1E2540]">
                {(insights?.platformBreakdown || []).map((p) => (
                  <tr key={p.platform}>
                    <td className="py-2.5 font-medium text-[#141133] dark:text-white">
                      {p.platform}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-[#4F4D63] dark:text-[#C5C2D4]">
                      {p.campaigns}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-[#4F4D63] dark:text-[#C5C2D4]">
                      {p.wins} / {p.losses}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-[#141133] dark:text-[#E5B85C]">
                      {p.sales.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Documented Mistakes & Lessons */}
      <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
        <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
          Accumulated Lessons Learned
        </h3>
        <div className="mt-4 divide-y divide-[#EFEAE0] dark:divide-[#1E2540]">
          {(insights?.lessonsLog || []).map((item) => (
            <div key={item.outcomeId} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <ProvenanceLabel
                  kind={item.dataOrigin === 'sample_demo' ? 'sample_demo' : 'actual_result'}
                  extra={`${item.outcomeStatus.toUpperCase()} · ROI ${formatRoi(item.roiPercent)}`}
                />
                <span className="text-[#646175] dark:text-[#A6A3B8]">
                  {formatDate(item.submittedAt)}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#141133] dark:text-white">
                {item.lessonsLearned}
              </p>
              <p className="mt-1 text-xs text-[#54516A] dark:text-[#A9A6BC]">
                Feedback: {item.customerFeedback}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
