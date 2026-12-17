import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Search } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';
import type { MemoriesResponse, RecalledMemoryItem } from '../types/api';
import { formatDate, formatRoi } from '../utils/format';
import { ProvenanceLabel } from '../components/ProvenanceLabel';

export default function MemoryExplorerPage() {
  const { activeBusiness } = useWorkspace();
  const [data, setData] = useState<MemoriesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [recallQuery, setRecallQuery] = useState(
    'What happened with Instagram marketing budget and sales outcomes?'
  );
  const [recallBudget, setRecallBudget] = useState<'low' | 'mid' | 'high'>('mid');
  const [recalling, setRecalling] = useState(false);
  const [recalledItems, setRecalledItems] = useState<RecalledMemoryItem[] | null>(null);
  const [recallError, setRecallError] = useState<string | null>(null);

  const loadMemories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getMemories(activeBusiness?.businessId);
      setData(res);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMemories();
  }, [activeBusiness?.businessId]);

  const handleRecall = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecalling(true);
    setRecallError(null);
    try {
      const res = await api.recallMemories({
        businessId: activeBusiness?.businessId,
        query: recallQuery,
        budget: recallBudget,
      });
      setRecalledItems(res.memories);
    } catch (err) {
      setRecallError(extractApiError(err).message);
    } finally {
      setRecalling(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Hindsight Recall Query Panel */}
      <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <ProvenanceLabel
              kind="hindsight_memory"
              extra={`Bank ID: ${data?.bankId || activeBusiness?.hindsightBankId || '—'}`}
            />
            <h2 className="mt-1 font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
              Test Hindsight Recall Retrieval
            </h2>
          </div>
          <button
            type="button"
            onClick={loadMemories}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD8C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1E1850] hover:bg-[#FAF8F4] dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#F3EFE6] dark:hover:bg-[#20294E]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Bank
          </button>
        </div>

        <form onSubmit={handleRecall} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8B879B]" />
            <input
              type="text"
              required
              value={recallQuery}
              onChange={(e) => setRecallQuery(e.target.value)}
              placeholder="Query Hindsight memories by natural language..."
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] py-2 pl-9 pr-3 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>
          <select
            value={recallBudget}
            onChange={(e) => setRecallBudget(e.target.value as 'low' | 'mid' | 'high')}
            className="rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-xs font-medium text-[#141133] dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white"
          >
            <option value="low">Recall Depth: Low</option>
            <option value="mid">Recall Depth: Mid</option>
            <option value="high">Recall Depth: High</option>
          </select>
          <button
            type="submit"
            disabled={recalling}
            className="whitespace-nowrap rounded-md bg-[#2A226B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] disabled:opacity-60 dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
          >
            {recalling ? 'Recalling...' : 'Run Hindsight Recall'}
          </button>
        </form>

        {recallError ? (
          <div className="mt-4 rounded-md border border-[#D4A84F]/50 bg-[#FDF7EA] p-3 text-xs text-[#4A320A] dark:border-[#C99738]/40 dark:bg-[#191528] dark:text-[#F4E3B8]">
            {recallError}{' '}
            <Link to="/settings" className="font-semibold underline">
              Check Hindsight Setup
            </Link>
          </div>
        ) : null}

        {recalledItems !== null ? (
          <div className="mt-5 border-t border-[#EFEAE0] pt-4 dark:border-[#1E2540]">
            <p className="text-xs font-semibold text-[#3D3B4F] dark:text-[#D1CEDE]">
              Recalled Experiences ({recalledItems.length})
            </p>
            <div className="mt-3 space-y-2.5">
              {recalledItems.length === 0 ? (
                <p className="text-sm text-[#646175] dark:text-[#A6A3B8]">
                  No memories matched this query in Hindsight.
                </p>
              ) : (
                recalledItems.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-md border border-[#E5DFD2] bg-[#FAF8F4] p-3.5 text-sm dark:border-[#222947] dark:bg-[#0B0F21]"
                  >
                    <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
                      {m.type || 'fact'} · ID <span className="font-mono">{m.id}</span>
                    </p>
                    <p className="mt-1 text-[#141133] dark:text-[#F4EFE6]">{m.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {/* Retained Hindsight Bank Units & Stored Reflections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
          <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            Retained Memories in Hindsight Bank
          </h3>
          <p className="mt-0.5 text-xs text-[#646175] dark:text-[#A6A3B8]">
            Live units fetched via Hindsight `listMemories`
          </p>

          <div className="mt-4 space-y-3">
            {loading ? (
              <p className="text-sm text-[#646175]">Loading Hindsight bank...</p>
            ) : data?.hindsight.available ? (
              data.hindsight.items.length > 0 ? (
                data.hindsight.items.map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-[#EFEAE0] pb-3 text-sm last:border-b-0 dark:border-[#1E2540]"
                  >
                    <div className="flex items-center justify-between text-xs text-[#646175] dark:text-[#A6A3B8]">
                      <span>{item.type || 'memory'}</span>
                      <span className="font-mono">{formatDate(item.mentionedAt || item.occurredStart)}</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-[#272440] dark:text-[#E6E2D8]">
                      {item.text}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#646175] dark:text-[#A6A3B8]">
                  The Hindsight bank is connected but has 0 retained units yet. Submit or sync a
                  campaign outcome to retain memories.
                </p>
              )
            ) : (
              <div className="rounded-md border border-[#D4A84F]/50 bg-[#FDF7EA] p-3.5 text-xs text-[#4A320A] dark:border-[#C99738]/40 dark:bg-[#191528] dark:text-[#F4E3B8]">
                {data?.hindsight.error || 'Hindsight bank unavailable.'}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
          <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            Stored Lessons & Retention Audit
          </h3>
          <p className="mt-0.5 text-xs text-[#646175] dark:text-[#A6A3B8]">
            Campaign outcomes and reflection syntheses logged by TRACEWISE AI
          </p>

          <div className="mt-4 space-y-4">
            {(data?.outcomeAuditLog || []).map((out) => (
              <div
                key={out.outcomeId}
                className="border-b border-[#EFEAE0] pb-3.5 last:border-b-0 dark:border-[#1E2540]"
              >
                <div className="flex items-center justify-between text-xs">
                  <ProvenanceLabel
                    kind={out.dataOrigin === 'sample_demo' ? 'sample_demo' : 'actual_result'}
                    extra={`ROI ${formatRoi(out.roiPercent)}`}
                  />
                  <span
                    className={
                      out.hindsightRetained
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : 'font-medium text-[#9A6B16] dark:text-[#E5B85C]'
                    }
                  >
                    {out.hindsightRetained ? 'Retained in Hindsight' : 'Pending Hindsight Sync'}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#272440] dark:text-[#E6E2D8]">
                  {out.lessonsLearned}
                </p>
                <p className="mt-1 font-mono text-xs text-[#646175] dark:text-[#A6A3B8]">
                  Doc: {out.hindsightDocumentId || out.campaignId}
                </p>
              </div>
            ))}

            {(data?.storedReflections || []).map((ref) => (
              <div
                key={ref.recommendationId}
                className="border-b border-[#EFEAE0] pb-3.5 last:border-b-0 dark:border-[#1E2540]"
              >
                <ProvenanceLabel
                  kind="hindsight_reflection"
                  extra={`${ref.recalledCount} memories recalled`}
                />
                <p className="mt-1 text-sm font-medium text-[#141133] dark:text-white">
                  {ref.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#54516A] dark:text-[#A9A6BC]">
                  {ref.reflectionText}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
