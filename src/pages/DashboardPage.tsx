import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';
import type { InsightsResponse } from '../types/api';
import { formatCurrency, formatDate, formatRoi } from '../utils/format';
import { ProvenanceLabel } from '../components/ProvenanceLabel';

export default function DashboardPage() {
  const { activeBusiness, refreshWorkspace } = useWorkspace();
  const [insights, setInsights] = useState<InsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getInsights(activeBusiness?.businessId);
      setInsights(data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [activeBusiness?.businessId]);

  const currency = insights?.business?.currency || activeBusiness?.currency || 'INR';
  const summary = insights?.summary;

  const chartData = (insights?.campaignTimeline || []).map((c) => ({
    name: c.title.length > 22 ? `${c.title.slice(0, 22)}...` : c.title,
    PlannedBudget: c.budget,
    ActualSales: c.actualSales ?? 0,
  }));

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <ProvenanceLabel
            kind={insights?.business?.dataOrigin === 'sample_demo' ? 'sample_demo' : 'user_entered'}
            extra={insights?.business ? `${insights.business.name} · ${insights.business.location}` : undefined}
          />
          <h2 className="mt-1 font-display text-lg font-semibold text-[#141133] dark:text-[#F8F3E9]">
            {insights?.business
              ? `${insights.business.name} Marketing Intelligence`
              : 'Configure a Business Profile to Begin'}
          </h2>
          <p className="mt-0.5 text-xs text-[#646175] dark:text-[#A6A3B8]">
            Hindsight Bank: <span className="font-mono">{insights?.business?.hindsightBankId || '—'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              fetchInsights();
              refreshWorkspace();
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D9D1C1] bg-white px-3 py-2 text-xs font-medium text-[#1E1850] transition-colors hover:bg-[#F5F1E8] dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#F3EFE6] dark:hover:bg-[#20294E]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/campaigns/new?preset=freshbite2"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#2A226B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
          >
            Run FreshBite Campaign 2 Demo
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      {/* KPI Metrics Row */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B]">
            <p className="text-xs font-medium text-[#646175] dark:text-[#A6A3B8]">
              Total Campaigns
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#141133] dark:text-[#F8F3E9]">
              {summary?.totalCampaigns ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
              {summary?.totalDecisions ?? 0} AI decision analyses run
            </p>
          </div>

          <div className="rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B]">
            <p className="text-xs font-medium text-[#646175] dark:text-[#A6A3B8]">
              Campaign Outcomes
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#141133] dark:text-[#F8F3E9]">
              {summary?.successfulCampaigns ?? 0} Win / {summary?.failedCampaigns ?? 0} Loss
            </p>
            <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
              {summary?.completedCampaigns ?? 0} completed · {summary?.partialCampaigns ?? 0} partial
            </p>
          </div>

          <div className="rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B]">
            <p className="text-xs font-medium text-[#646175] dark:text-[#A6A3B8]">
              Planned Marketing Budget
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#141133] dark:text-[#F8F3E9]">
              {formatCurrency(summary?.totalPlannedBudget ?? 0, currency)}
            </p>
            <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
              Actual Sales: {formatCurrency(summary?.totalActualSales ?? 0, currency)}
            </p>
          </div>

          <div className="rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B]">
            <p className="text-xs font-medium text-[#646175] dark:text-[#A6A3B8]">
              Hindsight Learning Loop
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#9A6B16] dark:text-[#E5B85C]">
              {summary?.retainedMemoriesCount ?? 0} Retained
            </p>
            <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
              Net ROI: <span className="font-mono tabular-nums">{formatRoi(summary?.overallRoiPercent)}</span>
            </p>
          </div>
        </div>
      )}

      {/* Charts & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B] lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
                Campaign Budget vs. Actual Sales
              </h3>
              <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
                Verified actual revenue compared against allocated marketing spend
              </p>
            </div>
            <Link
              to="/insights"
              className="text-xs font-semibold text-[#2A226B] hover:underline dark:text-[#E5B85C]"
            >
              Deep Insights
            </Link>
          </div>

          <div className="mt-4 h-72 w-full">
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[#646175] dark:text-[#A6A3B8]">
                No campaign data recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="PlannedBudget" name="Planned Budget" fill="#4338CA" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ActualSales" name="Actual Sales" fill="#D4A84F" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B] lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
                Learning Activity & Lessons
              </h3>
              <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
                Experiences stored for future campaign reflection
              </p>
            </div>
            <Link
              to="/memories"
              className="text-xs font-semibold text-[#2A226B] hover:underline dark:text-[#E5B85C]"
            >
              Memory Explorer
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {insights?.lessonsLog && insights.lessonsLog.length > 0 ? (
              insights.lessonsLog.slice(0, 4).map((lesson) => (
                <div
                  key={lesson.outcomeId}
                  className="border-b border-[#EFEAE0] pb-3 last:border-b-0 last:pb-0 dark:border-[#1E2540]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <ProvenanceLabel
                      kind={lesson.dataOrigin === 'sample_demo' ? 'sample_demo' : 'actual_result'}
                      extra={lesson.outcomeStatus.toUpperCase()}
                    />
                    <span className="font-mono tabular-nums text-[#646175] dark:text-[#A6A3B8]">
                      ROI {formatRoi(lesson.roiPercent)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-[#272440] dark:text-[#E6E2D8]">
                    {lesson.lessonsLearned}
                  </p>
                  <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
                    Hindsight status: {lesson.hindsightRetained ? 'Retained in memory bank' : 'Pending Hindsight API key'} · {formatDate(lesson.submittedAt)}
                  </p>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-sm text-[#646175] dark:text-[#A6A3B8]">
                No lessons recorded yet. Submit a campaign outcome to populate learning history.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Campaigns Ledger */}
      <div className="rounded-lg border border-[#E5DFD2] bg-white dark:border-[#222947] dark:bg-[#11162B]">
        <div className="flex items-center justify-between border-b border-[#E5DFD2] px-5 py-4 dark:border-[#222947]">
          <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            Recent Campaigns
          </h3>
          <Link
            to="/campaigns"
            className="text-xs font-semibold text-[#2A226B] hover:underline dark:text-[#E5B85C]"
          >
            View All Campaigns
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5DFD2] bg-[#FAF8F4] text-xs font-medium text-[#646175] dark:border-[#222947] dark:bg-[#0C1022] dark:text-[#A6A3B8]">
              <tr>
                <th className="px-5 py-3">Campaign</th>
                <th className="px-5 py-3">Platforms</th>
                <th className="px-5 py-3 text-right">Budget</th>
                <th className="px-5 py-3 text-right">Actual Sales</th>
                <th className="px-5 py-3">Outcome</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] dark:divide-[#1E2540]">
              {(insights?.campaignTimeline || []).slice().reverse().slice(0, 6).map((c) => (
                <tr key={c.campaignId} className="hover:bg-[#FAF8F4]/80 dark:hover:bg-[#161C38]">
                  <td className="px-5 py-3">
                    <p className="font-medium text-[#141133] dark:text-[#F8F3E9]">{c.title}</p>
                    <ProvenanceLabel kind={c.dataOrigin === 'sample_demo' ? 'sample_demo' : 'user_entered'} />
                  </td>
                  <td className="px-5 py-3 text-xs text-[#4F4D63] dark:text-[#C5C2D4]">
                    {c.platforms.join(' + ')}
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-[#141133] dark:text-[#F8F3E9]">
                    {formatCurrency(c.budget, currency)}
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-[#141133] dark:text-[#F8F3E9]">
                    {c.actualSales !== null ? formatCurrency(c.actualSales, currency) : '—'}
                  </td>
                  <td className="px-5 py-3 text-xs font-medium">
                    {c.outcomeStatus ? (
                      <span
                        className={
                          c.outcomeStatus === 'successful'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : c.outcomeStatus === 'unsuccessful'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-[#9A6B16] dark:text-[#E5B85C]'
                        }
                      >
                        {c.outcomeStatus.charAt(0).toUpperCase() + c.outcomeStatus.slice(1)} ({formatRoi(c.roiPercent)})
                      </span>
                    ) : (
                      <span className="text-[#646175] dark:text-[#A6A3B8]">Planned</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to={`/analysis/${c.campaignId}`}
                      className="text-xs font-semibold text-[#2A226B] hover:underline dark:text-[#E5B85C]"
                    >
                      {c.outcomeStatus ? 'Review' : 'Analyze'}
                    </Link>
                  </td>
                </tr>
              ))}
              {(!insights?.campaignTimeline || insights.campaignTimeline.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-[#646175] dark:text-[#A6A3B8]">
                    No campaigns found. Create your first campaign to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
