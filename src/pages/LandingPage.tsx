import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Brain, Database, Layers, Moon, ShieldCheck, Sun, Terminal } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Retain',
    detail:
      'Every marketing budget, channel mix, customer reaction, and actual sales figure is persisted into an isolated Hindsight memory bank.',
  },
  {
    num: '02',
    title: 'Recall',
    detail:
      'Before any new campaign recommendation is generated, multi-strategy TEMPR retrieval surfaces relevant historical wins and mistakes.',
  },
  {
    num: '03',
    title: 'Reflect',
    detail:
      'Hindsight reasons across past outcomes to synthesize why earlier strategies succeeded or failed and what patterns hold true.',
  },
  {
    num: '04',
    title: 'Recommend',
    detail:
      'Groq combines your current business constraints with recalled evidence to produce an explainable budget and risk plan.',
  },
  {
    num: '05',
    title: 'Learn',
    detail:
      'Once your campaign concludes, submitting actual revenue and customer feedback updates persistent business experience.',
  },
  {
    num: '06',
    title: 'Improve',
    detail:
      'Subsequent campaigns inherit accumulated evidence automatically—preventing repeated channel misallocation without model retraining.',
  },
];

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#14182B] dark:bg-[#090D1A] dark:text-[#F4EFE6]">
      {/* Strict 3-Zone Top Bar */}
      <header className="border-b border-[#E5DFD2] bg-white/95 backdrop-blur dark:border-[#202744] dark:bg-[#0D1224]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#1E1850] whitespace-nowrap shrink-0 dark:text-[#F3D283]"
          >
            TRACEWISE AI
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#54516A] md:flex dark:text-[#B5B2C6]">
            <a
              href="#workflow"
              className="transition-colors hover:text-[#1E1850] whitespace-nowrap shrink-0 dark:hover:text-[#F3D283]"
            >
              Workflow
            </a>
            <a
              href="#freshbite-case"
              className="transition-colors hover:text-[#1E1850] whitespace-nowrap shrink-0 dark:hover:text-[#F3D283]"
            >
              FreshBite Case
            </a>
            <a
              href="#architecture"
              className="transition-colors hover:text-[#1E1850] whitespace-nowrap shrink-0 dark:hover:text-[#F3D283]"
            >
              Architecture
            </a>
            <a
              href="#band-desktop"
              className="transition-colors hover:text-[#1E1850] whitespace-nowrap shrink-0 dark:hover:text-[#F3D283]"
            >
              Band AI Desktop
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#2A226B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
            >
              Open Workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="text-xs font-semibold tracking-wide text-[#9A6B16] dark:text-[#E5B85C]">
              Business Decision Intelligence · Persistent Hindsight Memory
            </p>
            <h1
              className="mt-3 max-w-2xl font-display font-bold tracking-tight text-[#141133] dark:text-[#FBF7EE]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08, textWrap: 'balance' }}
            >
              Learn from Every Decision. Never Repeat the Same Mistake.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4F4D63] dark:text-[#C5C2D4]">
              Small and medium businesses lose marketing capital when past campaign results live in
              forgotten spreadsheets. TRACEWISE AI retains actual campaign outcomes in Hindsight,
              recalls relevant lessons before every new spend, and produces grounded strategy
              recommendations via Groq.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#2A226B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E1850] dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
              >
                Launch Decision Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/analysis"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-[#D9D1C1] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E1850] transition-colors hover:bg-[#F3EFE6] dark:border-[#2A3256] dark:bg-[#12172E] dark:text-[#F3EFE6] dark:hover:bg-[#1B2242]"
              >
                Inspect AI Analysis Flow
              </Link>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-[#DFD8C8] bg-[#12162B] dark:border-[#262E4E]">
              <img
                src="/src/assets/images/hero_decision_intelligence_1797517199726.jpg"
                alt="Marketing strategy leadership team reviewing persistent campaign performance analytics"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090D1A]/85 via-[#090D1A]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-xs font-medium text-[#E5B85C]">
                  Retain · Recall · Reflect · Recommend · Learn · Improve
                </p>
                <p className="mt-1 font-display text-base font-semibold text-[#FAF6EE]">
                  Evidence-backed marketing decisions grounded in actual business history.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Stage Memory Workflow */}
      <section
        id="workflow"
        className="border-t border-[#E5DFD2] bg-white py-16 dark:border-[#202744] dark:bg-[#0D1224]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#141133] dark:text-[#F8F3E9] sm:text-3xl">
              Closed-Loop Persistent Memory Architecture
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#54516A] dark:text-[#A9A6BC]">
              Unlike stateless chatbots that start from zero on every prompt, TRACEWISE AI enforces a
              six-stage learning loop backed by Hindsight AI memory banks.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-lg border border-[#E6E0D3] bg-[#FAF8F4] p-6 dark:border-[#222947] dark:bg-[#12172E]"
              >
                <p className="font-mono text-xs font-semibold text-[#2A226B] dark:text-[#E5B85C]">
                  {step.num}. {step.title}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#3D3B4F] dark:text-[#D1CEDE]">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FreshBite Foods Real-World Demo Case */}
      <section id="freshbite-case" className="border-t border-[#E5DFD2] py-16 dark:border-[#202744]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="h-full overflow-hidden rounded-xl border border-[#DFD8C8] bg-[#151230] dark:border-[#252D4D]">
                <img
                  src="/src/assets/images/freshbite_campaign_visual_1797517199980.jpg"
                  alt="FreshBite Foods healthy meal bowls sample business case study"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-semibold text-[#9A6B16] dark:text-[#E5B85C]">
                Interactive Sample Case · FreshBite Foods
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#141133] dark:text-[#F8F3E9] sm:text-3xl">
                How Campaign 1’s ₹40,000 Loss Prevents Future Mistakes
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4F4D63] dark:text-[#C5C2D4]">
                FreshBite Foods comes pre-loaded with a clearly labeled historical baseline so you
                can test memory-driven recommendations immediately inside the workspace.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-[#E6E0D3] bg-white p-4 dark:border-[#222947] dark:bg-[#12172E]">
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                    Campaign 1 · Sample Baseline
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-[#141133] dark:text-white">
                    Instagram Only
                  </p>
                  <p className="mt-2 font-mono text-xs tabular-nums text-[#54516A] dark:text-[#A9A6BC]">
                    Budget: ₹50,000
                  </p>
                  <p className="font-mono text-xs tabular-nums text-rose-600 dark:text-rose-400">
                    Actual Sales: ₹10,000 (-80% ROI)
                  </p>
                </div>

                <div className="rounded-lg border border-[#E6E0D3] bg-white p-4 dark:border-[#222947] dark:bg-[#12172E]">
                  <p className="text-xs font-medium text-[#2A226B] dark:text-[#E5B85C]">
                    Campaign 2 · Recall + Reflect
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-[#141133] dark:text-white">
                    Instagram + Google Ads
                  </p>
                  <p className="mt-2 font-mono text-xs tabular-nums text-[#54516A] dark:text-[#A9A6BC]">
                    Budget: ₹30,000
                  </p>
                  <p className="text-xs text-[#54516A] dark:text-[#A9A6BC]">
                    Recalls Campaign 1 failure before recommending split.
                  </p>
                </div>

                <div className="rounded-lg border border-[#E6E0D3] bg-white p-4 dark:border-[#222947] dark:bg-[#12172E]">
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Campaign 3 · Compounded Memory
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-[#141133] dark:text-white">
                    Multi-Campaign Evidence
                  </p>
                  <p className="mt-2 text-xs text-[#54516A] dark:text-[#A9A6BC]">
                    Synthesizes both Campaign 1 and your Campaign 2 outcome into higher-confidence
                    allocation.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to="/campaigns/new?preset=freshbite2"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#2A226B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
                >
                  Try FreshBite Campaign 2 Demo
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture & Band AI Desktop */}
      <section
        id="architecture"
        className="border-t border-[#E5DFD2] bg-white py-16 dark:border-[#202744] dark:bg-[#0D1224]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-lg border border-[#E6E0D3] bg-[#FAF8F4] p-7 dark:border-[#222947] dark:bg-[#12172E]">
              <div className="flex items-center gap-2.5 text-[#141133] dark:text-[#F8F3E9]">
                <Brain className="h-5 w-5 text-[#2A226B] dark:text-[#E5B85C]" />
                <h3 className="font-display text-lg font-semibold">
                  Verified Full-Stack Intelligence Stack
                </h3>
              </div>
              <div className="mt-5 space-y-4 text-sm text-[#4F4D63] dark:text-[#C5C2D4]">
                <div className="flex items-start gap-3">
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#2A226B] dark:text-[#E5B85C]" />
                  <p>
                    <span className="font-semibold text-[#141133] dark:text-white">
                      Hindsight AI (@vectorize-io/hindsight-client):
                    </span>{' '}
                    Executes real Retain, Recall, and Reflect operations across isolated per-business
                    memory banks.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2A226B] dark:text-[#E5B85C]" />
                  <p>
                    <span className="font-semibold text-[#141133] dark:text-white">
                      Groq API Inference:
                    </span>{' '}
                    Generates structured strategy, budget splits, and risk mitigations conditioned on
                    recalled memory context.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#2A226B] dark:text-[#E5B85C]" />
                  <p>
                    <span className="font-semibold text-[#141133] dark:text-white">
                      MongoDB Atlas:
                    </span>{' '}
                    Stores structured collections for businesses, campaigns, campaign outcomes, and
                    recommendation audit trails.
                  </p>
                </div>
              </div>
            </div>

            <div
              id="band-desktop"
              className="rounded-lg border border-[#E6E0D3] bg-[#FAF8F4] p-7 dark:border-[#222947] dark:bg-[#12172E]"
            >
              <div className="flex items-center gap-2.5 text-[#141133] dark:text-[#F8F3E9]">
                <Terminal className="h-5 w-5 text-[#2A226B] dark:text-[#E5B85C]" />
                <h3 className="font-display text-lg font-semibold">
                  Band AI Desktop Integration Workflow
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4F4D63] dark:text-[#C5C2D4]">
                Band Desktop connects local coding and workflow agents into shared workspace rooms
                using <span className="font-mono text-xs">@mentions</span> and human-in-the-loop
                approvals. Teams building or extending TRACEWISE AI use Band Desktop to coordinate
                backend API changes, Hindsight memory schema tests, and frontend verification.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-[#54516A] dark:text-[#A9A6BC]">
                <li>1. Install Band Desktop from band.ai and sign in to initialize the local CLI daemon.</li>
                <li>2. Open this repository inside a Band room to coordinate local coding agents.</li>
                <li>3. Run readiness checks and verify API/Hindsight endpoints before demoing.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E5DFD2] bg-white py-8 dark:border-[#202744] dark:bg-[#090D1A]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-[#54516A] sm:flex-row sm:px-6 lg:px-8 dark:text-[#A9A6BC]">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-[#1E1850] dark:text-[#F3D283]">
              TRACEWISE AI
            </span>
            <span aria-hidden="true">·</span>
            <span>Persistent Decision Intelligence for SMB Marketing</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/dashboard" className="hover:text-[#1E1850] dark:hover:text-[#F3D283]">
              Dashboard
            </Link>
            <Link to="/memories" className="hover:text-[#1E1850] dark:hover:text-[#F3D283]">
              Memory Explorer
            </Link>
            <Link to="/settings" className="hover:text-[#1E1850] dark:hover:text-[#F3D283]">
              Integration Health
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-[#1E1850] dark:hover:text-[#F3D283]"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{theme === 'dark' ? 'Royal Light Mode' : 'Royal Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
