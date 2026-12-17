import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Brain,
  Building2,
  ClipboardCheck,
  History,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Moon,
  PlusCircle,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { IntegrationAlert } from '../components/IntegrationAlert';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/business', label: 'Business Profile', icon: Building2 },
  { to: '/campaigns/new', label: 'Create Campaign', icon: PlusCircle },
  { to: '/analysis', label: 'AI Decision Analysis', icon: Brain },
  { to: '/campaigns', label: 'Campaign History', icon: History },
  { to: '/memories', label: 'Memory Explorer', icon: BarChart3 },
  { to: '/insights', label: 'Learning Insights', icon: Lightbulb },
  { to: '/outcomes', label: 'Outcome Submission', icon: ClipboardCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES: Array<{ prefix: string; title: string; subtitle: string }> = [
  { prefix: '/dashboard', title: 'Decision Dashboard', subtitle: 'Overview of campaigns, memory activity, and verified ROI' },
  { prefix: '/business', title: 'Business Profile', subtitle: 'Active SMB context and isolated Hindsight memory bank' },
  { prefix: '/campaigns/new', title: 'Create Campaign', subtitle: 'Define campaign parameters before memory-backed analysis' },
  { prefix: '/analysis', title: 'AI Decision Analysis', subtitle: 'Hindsight Recall & Reflect paired with Groq recommendation' },
  { prefix: '/campaigns', title: 'Campaign History', subtitle: 'Chronological ledger of planned and completed campaigns' },
  { prefix: '/memories', title: 'Memory Explorer', subtitle: 'Inspect retained experiences, recall queries, and stored lessons' },
  { prefix: '/insights', title: 'Learning Insights', subtitle: 'Cross-campaign improvement trends and strategic reflections' },
  { prefix: '/outcomes', title: 'Outcome Submission', subtitle: 'Record actual results and retain experience in Hindsight' },
  { prefix: '/settings', title: 'Settings & Integrations', subtitle: 'Verify MongoDB Atlas, Hindsight AI, Groq, and workspace theme' },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { activeBusiness, businesses, setActiveBusinessId, integrations } = useWorkspace();
  const location = useLocation();

  const currentHeader =
    ROUTE_TITLES.find((r) => location.pathname.startsWith(r.prefix)) || ROUTE_TITLES[0];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#151230] px-4 py-5 text-[#EAE4D7] dark:bg-[#0D1022]">
      <div>
        <div className="mb-6 flex items-center justify-between px-2">
          <Link
            to="/"
            className="font-display text-base font-bold tracking-tight text-[#F6EFE2] whitespace-nowrap"
          >
            TRACEWISE AI
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-[#B7B0A1] hover:bg-white/10 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 px-2">
          <label
            htmlFor="workspace-business-select"
            className="mb-1.5 block text-xs font-medium text-[#B7B0A1]"
          >
            Active Business
          </label>
          <select
            id="workspace-business-select"
            value={activeBusiness?.businessId || ''}
            onChange={(e) => setActiveBusinessId(e.target.value)}
            className="w-full rounded-md border border-[#2D2954] bg-[#1D1942] px-2.5 py-2 text-xs font-medium text-[#F6EFE2] focus:border-[#D4A84F] focus:outline-none dark:border-[#252B49] dark:bg-[#141933]"
          >
            {businesses.length === 0 ? (
              <option value="">No business configured</option>
            ) : (
              businesses.map((b) => (
                <option key={b.businessId} value={b.businessId}>
                  {b.name}
                </option>
              ))
            )}
          </select>
        </div>

        <nav className="space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/campaigns'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#D4A84F] text-[#110E24] font-semibold'
                      : 'text-[#C8C2B4] hover:bg-white/8 hover:text-[#FAF6EE]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#2A2650] pt-4">
        <div className="px-2 text-xs text-[#A9A292]">
          <p className="font-medium text-[#E5B85C]">Memory Workflow</p>
          <p className="mt-1 leading-relaxed">
            Retain → Recall → Reflect → Recommend → Learn → Improve
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F4] text-[#14182B] dark:bg-[#090D1A] dark:text-[#F4EFE6]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#2A2650] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#090D1A]/65"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 border-r border-[#2A2650] bg-[#151230] dark:bg-[#0D1022]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E5DFD2] bg-white/95 px-4 py-3.5 backdrop-blur dark:border-[#202744] dark:bg-[#0D1224]/95 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md border border-[#E5DFD2] p-2 text-[#312E81] hover:bg-[#F5F1E8] dark:border-[#252D4D] dark:text-[#E5B85C] dark:hover:bg-[#161C36] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold tracking-tight text-[#1A1640] dark:text-[#F8F3E9]">
                {currentHeader.title}
              </h1>
              <p className="hidden truncate text-xs text-[#646175] dark:text-[#A6A3B8] sm:block">
                {currentHeader.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5DFD2] bg-white text-[#312E81] transition-colors hover:bg-[#F5F1E8] dark:border-[#252D4D] dark:bg-[#141A33] dark:text-[#E5B85C] dark:hover:bg-[#1D2445]"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/campaigns/new"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#2A226B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Campaign
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <IntegrationAlert integrations={integrations} />
          {children}
        </main>
      </div>
    </div>
  );
}
