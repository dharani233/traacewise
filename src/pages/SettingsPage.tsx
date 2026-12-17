import { useState } from 'react';
import { CheckCircle2, Moon, RefreshCw, RotateCcw, Sun, XCircle } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { useWorkspace } from '../contexts/WorkspaceContext';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { integrations, refreshWorkspace } = useWorkspace();

  const [checking, setChecking] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  const handleRefreshHealth = async () => {
    setChecking(true);
    setActionErr(null);
    try {
      await refreshWorkspace();
      setActionMsg('Verified live integration health checks against server environment.');
    } catch (err) {
      setActionErr(extractApiError(err).message);
    } finally {
      setChecking(false);
    }
  };

  const handleSyncDemo = async () => {
    setChecking(true);
    setActionMsg(null);
    setActionErr(null);
    try {
      await api.seedDemo();
      await refreshWorkspace();
      setActionMsg('FreshBite Foods sample campaign verified and synced.');
    } catch (err) {
      setActionErr(extractApiError(err).message);
    } finally {
      setChecking(false);
    }
  };

  const handleResetDemo = async () => {
    setChecking(true);
    setActionMsg(null);
    setActionErr(null);
    try {
      await api.resetDemo();
      await refreshWorkspace();
      setActionMsg('FreshBite Foods baseline demo reset cleanly.');
    } catch (err) {
      setActionErr(extractApiError(err).message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {actionMsg ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          {actionMsg}
        </div>
      ) : null}
      {actionErr ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {actionErr}
        </div>
      ) : null}

      {/* Live Integration Verification */}
      <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
              Live Service & Secret Verification
            </h2>
            <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
              All API credentials remain strictly server-side in Google AI Studio → Settings → Secrets.
            </p>
          </div>
          <button
            type="button"
            disabled={checking}
            onClick={handleRefreshHealth}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD8C8] bg-white px-3 py-1.5 text-xs font-medium text-[#1E1850] hover:bg-[#FAF8F4] disabled:opacity-60 dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#F3EFE6] dark:hover:bg-[#20294E]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Re-verify Connections
          </button>
        </div>

        <div className="mt-5 divide-y divide-[#EFEAE0] dark:divide-[#1E2540]">
          {/* Hindsight */}
          <div className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#141133] dark:text-white">
                Hindsight AI Persistent Memory (HINDSIGHT_API_KEY)
              </p>
              <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
                Base URL: <span className="font-mono">{integrations?.hindsight.baseUrl || 'https://api.hindsight.vectorize.io'}</span>
                {integrations?.hindsight.apiVersion ? ` · API v${integrations.hindsight.apiVersion}` : ''}
              </p>
              {integrations?.hindsight.error ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {integrations.hindsight.error}
                </p>
              ) : null}
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
              {integrations?.hindsight.connected ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Connected</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span className="text-rose-700 dark:text-rose-400">Not Connected</span>
                </>
              )}
            </div>
          </div>

          {/* Groq */}
          <div className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#141133] dark:text-white">
                Groq Inference API (GROQ_API_KEY)
              </p>
              <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
                Model: <span className="font-mono">{integrations?.groq.model || 'llama-3.3-70b-versatile'}</span>
              </p>
              {integrations?.groq.error ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {integrations.groq.error}
                </p>
              ) : null}
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
              {integrations?.groq.connected ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Connected</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span className="text-rose-700 dark:text-rose-400">Not Connected</span>
                </>
              )}
            </div>
          </div>

          {/* MongoDB */}
          <div className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#141133] dark:text-white">
                MongoDB Atlas Database (MONGODB_URI)
              </p>
              <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
                State: {integrations?.mongodb.stateLabel || 'unknown'}
                {integrations?.mongodb.databaseName ? ` · DB: ${integrations.mongodb.databaseName}` : ''}
              </p>
              {integrations?.mongodb.error ? (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {integrations.mongodb.error}{' '}
                  {integrations.mongodb.error.toLowerCase().includes('whitelist')
                    ? 'In MongoDB Atlas -> Network Access -> IP Access List, add 0.0.0.0/0 so Cloud Run containers can connect.'
                    : integrations.mongodb.error.toLowerCase().includes('auth')
                      ? 'Check your MONGODB_URI secret in Google AI Studio -> Settings -> Secrets: remove any < > brackets around the password and verify the user in MongoDB Atlas -> Database Access.'
                      : ''}
                </p>
              ) : null}
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
              {integrations?.mongodb.connected ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Connected</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                  <span className="text-rose-700 dark:text-rose-400">Not Connected</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Appearance & Demo Controls */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
          <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            Royal Interface Theme
          </h3>
          <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
            Switch between Royal Midnight Indigo & Gold (dark) and Royal Ivory & Sapphire (light).
          </p>
          <button
            type="button"
            onClick={toggleTheme}
            className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-4 py-2 text-xs font-semibold text-[#1E1850] hover:bg-[#EFEAE0] dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#E5B85C] dark:hover:bg-[#20294E]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Current: {theme === 'dark' ? 'Royal Midnight Dark' : 'Royal Ivory Light'} (Click to Switch)
          </button>
        </div>

        <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
          <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            FreshBite Foods Demo Data
          </h3>
          <p className="mt-1 text-xs text-[#646175] dark:text-[#A6A3B8]">
            Ensure FreshBite Campaign 1 baseline is seeded or reset demo state before presenting.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={checking}
              onClick={handleSyncDemo}
              className="rounded-md bg-[#2A226B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E1850] disabled:opacity-60 dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
            >
              Seed / Sync Demo
            </button>
            <button
              type="button"
              disabled={checking}
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD8C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E1850] hover:bg-[#FAF8F4] disabled:opacity-60 dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#F3EFE6] dark:hover:bg-[#20294E]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
          </div>
        </div>
      </div>

      {/* Band AI Desktop Usage Guide */}
      <div className="rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]">
        <h3 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
          Band AI Desktop — Local Agent Collaboration
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4F4D63] dark:text-[#C5C2D4]">
          Band Desktop connects local coding agents (Claude Code, Codex, Cursor, Gemini CLI) into
          collaborative rooms via a local daemon and <span className="font-mono text-xs">docs.band.ai</span>.
          Use Band Desktop alongside this project to review PRs, supervise automated test runs, and
          orchestrate Hindsight memory verification workflows.
        </p>
      </div>
    </div>
  );
}
