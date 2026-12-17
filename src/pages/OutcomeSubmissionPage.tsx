import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';
import type { Campaign } from '../types/api';
import { formatCurrency } from '../utils/format';

export default function OutcomeSubmissionPage() {
  const { activeBusiness, refreshWorkspace } = useWorkspace();
  const [searchParams] = useSearchParams();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignId, setCampaignId] = useState(searchParams.get('campaignId') || '');
  const [actualSales, setActualSales] = useState('');
  const [actualSpend, setActualSpend] = useState('');
  const [leadsGenerated, setLeadsGenerated] = useState('0');
  const [conversions, setConversions] = useState('0');
  const [outcomeStatus, setOutcomeStatus] = useState<'successful' | 'unsuccessful' | 'partial'>(
    'successful'
  );
  const [customerFeedback, setCustomerFeedback] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    roiPercent: number;
    hindsightRetained: boolean;
    documentId: string;
    hindsightError: string | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await api.getCampaigns(activeBusiness?.businessId);
      if (!active) return;
      setCampaigns(res.campaigns);
      const paramId = searchParams.get('campaignId');
      const target =
        res.campaigns.find((c) => c.campaignId === paramId) ||
        res.campaigns.find((c) => c.status !== 'completed') ||
        res.campaigns[0];
      if (target) {
        setCampaignId(target.campaignId);
        setActualSpend(String(target.budget));
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [activeBusiness?.businessId]);

  const selectedCampaign = campaigns.find((c) => c.campaignId === campaignId) || null;

  const handleCampaignChange = (id: string) => {
    setCampaignId(id);
    const camp = campaigns.find((c) => c.campaignId === id);
    if (camp) {
      setActualSpend(String(camp.budget));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignId) {
      setError('Select a campaign first.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setResult(null);

    try {
      const res = await api.submitOutcome({
        campaignId,
        actualSales: Number(actualSales),
        actualSpend: Number(actualSpend),
        leadsGenerated: Number(leadsGenerated),
        conversions: Number(conversions),
        outcomeStatus,
        customerFeedback,
        lessonsLearned,
        dataOrigin: 'user_entered',
      });

      setResult({
        roiPercent: res.outcome.roiPercent,
        hindsightRetained: res.hindsightRetain.retained,
        documentId: res.hindsightRetain.documentId,
        hindsightError: res.hindsightRetain.error,
      });
      await refreshWorkspace();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
        <h2 className="font-display text-lg font-semibold text-[#141133] dark:text-[#F8F3E9]">
          Submit Actual Campaign Outcome (LEARN → RETAIN)
        </h2>
        <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
          Recording real revenue and lessons stores this experience in MongoDB and retains it into
          your Hindsight memory bank for future campaigns.
        </p>

        {result ? (
          <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="font-semibold">
                  Outcome Saved (Computed ROI: {result.roiPercent}%)
                </p>
                <p className="mt-1 text-xs">
                  {result.hindsightRetained
                    ? `Retained in Hindsight memory bank (Document ID: ${result.documentId}). Future campaign analyses will recall and reflect on this outcome.`
                    : `Saved in application storage, but Hindsight Retain did not complete: ${result.hindsightError}`}
                </p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                  <Link to="/memories" className="underline">
                    Inspect in Memory Explorer
                  </Link>
                  <Link to="/campaigns/new?preset=freshbite3" className="underline">
                    Plan Next Campaign Using This Experience
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Campaign
            </label>
            <select
              value={campaignId}
              onChange={(e) => handleCampaignChange(e.target.value)}
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            >
              {campaigns.length === 0 ? (
                <option value="">No campaigns found</option>
              ) : (
                campaigns.map((c) => (
                  <option key={c.campaignId} value={c.campaignId}>
                    {c.title} ({formatCurrency(c.budget, c.currency)} · {c.status})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
                Actual Sales ({selectedCampaign?.currency || 'INR'})
              </label>
              <input
                type="number"
                min="0"
                required
                value={actualSales}
                onChange={(e) => setActualSales(e.target.value)}
                placeholder="e.g., 68000"
                className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 font-mono text-sm tabular-nums text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
                Actual Spend ({selectedCampaign?.currency || 'INR'})
              </label>
              <input
                type="number"
                min="0"
                required
                value={actualSpend}
                onChange={(e) => setActualSpend(e.target.value)}
                className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 font-mono text-sm tabular-nums text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
                Leads Generated
              </label>
              <input
                type="number"
                min="0"
                value={leadsGenerated}
                onChange={(e) => setLeadsGenerated(e.target.value)}
                className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 font-mono text-sm tabular-nums text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
                Conversions / Orders
              </label>
              <input
                type="number"
                min="0"
                value={conversions}
                onChange={(e) => setConversions(e.target.value)}
                className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 font-mono text-sm tabular-nums text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Outcome Classification
            </span>
            <div className="flex flex-wrap gap-2">
              {(['successful', 'partial', 'unsuccessful'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOutcomeStatus(status)}
                  className={`rounded-md border px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                    outcomeStatus === status
                      ? 'border-[#2A226B] bg-[#2A226B] text-white dark:border-[#D4A84F] dark:bg-[#D4A84F] dark:text-[#0E0B22] font-semibold'
                      : 'border-[#DFD8C8] bg-[#FAF8F4] text-[#3D3B4F] hover:bg-[#EFEAE0] dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-[#C5C2D4] dark:hover:bg-[#171E3A]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Customer & Market Feedback
            </label>
            <textarea
              rows={3}
              required
              value={customerFeedback}
              onChange={(e) => setCustomerFeedback(e.target.value)}
              placeholder="What did customers respond to, and which platform drove qualified conversions?"
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Key Lessons Learned (Retained for Future Campaigns)
            </label>
            <textarea
              rows={3}
              required
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              placeholder="What concrete rule or insight should TRACEWISE AI remember next time?"
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>

          <div className="flex justify-end border-t border-[#EFEAE0] pt-4 dark:border-[#1E2540]">
            <button
              type="submit"
              disabled={submitting || !campaignId}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#2A226B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E1850] disabled:opacity-60 dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
            >
              <ClipboardCheck className="h-4 w-4" />
              {submitting ? 'Saving & Retaining...' : 'Submit Outcome & Retain in Hindsight'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
