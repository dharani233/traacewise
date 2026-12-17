import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import type { IntegrationHealthResponse } from '../types/api';

export function IntegrationAlert({ integrations }: { integrations: IntegrationHealthResponse | null }) {
  if (!integrations) return null;

  const missing: string[] = [];
  if (!integrations.mongodb.connected) missing.push('MONGODB_URI');
  if (!integrations.hindsight.connected) missing.push('HINDSIGHT_API_KEY');
  if (!integrations.groq.connected) missing.push('GROQ_API_KEY');

  if (missing.length === 0) return null;

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-lg border border-[#D4A84F]/50 bg-[#FDF7EA] p-4 text-sm text-[#4A320A] dark:border-[#C99738]/40 dark:bg-[#191528] dark:text-[#F4E3B8] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B47B1B] dark:text-[#E5B85C]" />
        <div>
          <p className="font-medium">
            External integrations pending configuration: {missing.join(', ')}
          </p>
          <p className="mt-0.5 text-xs text-[#6B4A14] dark:text-[#D8C59A]">
            {integrations.mongodb.configured && !integrations.mongodb.connected
              ? 'MongoDB Atlas authentication or network access needs verification in Settings -> Secrets. Currently using local preview storage.'
              : integrations.storageMode === 'ephemeral_preview'
                ? 'Running in local preview storage until MongoDB Atlas is connected. Add required secrets in Google AI Studio -> Settings -> Secrets.'
                : 'Add the missing secrets in Google AI Studio -> Settings -> Secrets to enable live Hindsight memory and Groq analysis.'}
          </p>
        </div>
      </div>
      <Link
        to="/settings"
        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#C99738]/60 bg-white px-3 py-1.5 text-xs font-semibold text-[#312E81] transition-colors hover:bg-[#F5EFE1] dark:border-[#C99738]/50 dark:bg-[#231F3A] dark:text-[#F3D283] dark:hover:bg-[#2E294D]"
      >
        Check Integration Status
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
