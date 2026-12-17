import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';
import type { Campaign } from '../types/api';
import { formatCurrency, formatDate, formatRoi } from '../utils/format';
import { ProvenanceLabel } from '../components/ProvenanceLabel';

export default function CampaignHistoryPage() {
  const { activeBusiness } = useWorkspace();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'planned' | 'completed'>('all');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getCampaigns(activeBusiness?.businessId);
        if (active) setCampaigns(res.campaigns);
      } catch (err) {
        if (active) setError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [activeBusiness?.businessId]);

  const filtered = useMemo(() => {
    return campaigns.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          c.title.toLowerCase().includes(q) ||
          c.platforms.join(' ').toLowerCase().includes(q) ||
          c.objective.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [campaigns, statusFilter, search]);

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5DFD2] bg-white p-4 dark:border-[#222947] dark:bg-[#11162B] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8B879B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, platform, objective..."
            className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] py-1.5 pl-9 pr-3 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
        </div>

        <div className="flex items-center gap-1 rounded-md bg-[#F2EDE3] p-1 dark:bg-[#0A0E1F]">
          {(['all', 'planned', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-white text-[#1E1850] shadow-sm dark:bg-[#D4A84F] dark:text-[#0E0B22]'
                  : 'text-[#646175] hover:text-[#141133] dark:text-[#A6A3B8] dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-lg border border-[#E5DFD2] bg-white dark:border-[#222947] dark:bg-[#11162B]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5DFD2] bg-[#FAF8F4] text-xs font-medium text-[#646175] dark:border-[#222947] dark:bg-[#0C1022] dark:text-[#A6A3B8]">
              <tr>
                <th className="px-5 py-3">Campaign & Origin</th>
                <th className="px-5 py-3">Platforms</th>
                <th className="px-5 py-3 text-right">Budget</th>
                <th className="px-5 py-3 text-right">Actual Sales</th>
                <th className="px-5 py-3">Status & ROI</th>
                <th className="px-5 py-3">Hindsight</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#1E2540]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-sm text-[#646175] dark:text-[#A6A3B8]">
                    Loading campaign history...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-[#646175] dark:text-[#A6A3B8]">
                    No matching campaigns found.{' '}
                    <Link to="/campaigns/new" className="font-semibold text-[#2A226B] hover:underline dark:text-[#E5B85C]">
                      Create a campaign
                    </Link>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.campaignId} className="hover:bg-[#FAF8F4]/80 dark:hover:bg-[#161C38]">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#141133] dark:text-[#F8F3E9]">{c.title}</p>
                      <ProvenanceLabel
                        kind={c.dataOrigin === 'sample_demo' ? 'sample_demo' : 'user_entered'}
                        extra={formatDate(c.createdAt)}
                      />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#4F4D63] dark:text-[#C5C2D4]">
                      {c.platforms.join(' + ')}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#141133] dark:text-[#F8F3E9]">
                      {formatCurrency(c.budget, c.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#141133] dark:text-[#F8F3E9]">
                      {c.outcome ? formatCurrency(c.outcome.actualSales, c.currency) : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {c.outcome ? (
                        <span
                          className={`font-medium ${
                            c.outcome.outcomeStatus === 'successful'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : c.outcome.outcomeStatus === 'unsuccessful'
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-[#9A6B16] dark:text-[#E5B85C]'
                          }`}
                        >
                          {c.outcome.outcomeStatus.toUpperCase()} · {formatRoi(c.outcome.roiPercent)}
                        </span>
                      ) : (
                        <span className="text-[#646175] dark:text-[#A6A3B8]">
                          Planned ({c.recommendationsCount || 0} analyses)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {c.outcome ? (
                        c.outcome.hindsightRetained ? (
                          <span className="text-emerald-700 dark:text-emerald-400">Retained</span>
                        ) : (
                          <span className="text-[#9A6B16] dark:text-[#E5B85C]">Pending Sync</span>
                        )
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <Link
                          to={`/analysis/${c.campaignId}`}
                          className="text-xs font-semibold text-[#2A226B] hover:underline whitespace-nowrap dark:text-[#E5B85C]"
                        >
                          AI Analysis
                        </Link>
                        {!c.outcome ? (
                          <Link
                            to={`/outcomes?campaignId=${c.campaignId}`}
                            className="text-xs font-semibold text-[#54516A] hover:underline whitespace-nowrap dark:text-[#C5C2D4]"
                          >
                            Log Outcome
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
