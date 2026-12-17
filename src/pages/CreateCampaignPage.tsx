import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Brain, PlusCircle } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';

const PLATFORM_OPTIONS = [
  'Instagram',
  'Google Ads',
  'Facebook',
  'YouTube',
  'WhatsApp',
  'Email',
  'LinkedIn',
];

export default function CreateCampaignPage() {
  const { activeBusiness } = useWorkspace();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [title, setTitle] = useState('');
  const [platforms, setPlatforms] = useState<string[]>(['Instagram', 'Google Ads']);
  const [budget, setBudget] = useState('30000');
  const [objective, setObjective] = useState('Increase sales');
  const [targetAudience, setTargetAudience] = useState('');
  const [durationDays, setDurationDays] = useState('30');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFreshBiteCampaign2 = () => {
    setTitle('FreshBite Q2 Recovery — High-Intent Search & Retargeting');
    setPlatforms(['Instagram', 'Google Ads']);
    setBudget('30000');
    setObjective('Increase sales');
    setTargetAudience('Urban professionals in Bengaluru searching for healthy weekday lunch delivery');
    setDurationDays('30');
    setNotes(
      'Second campaign after Campaign 1 Instagram-only test (₹50,000 budget, ₹10,000 sales). Testing combined Instagram + Google Ads with ₹30,000 budget.'
    );
  };

  const loadFreshBiteCampaign3 = () => {
    setTitle('FreshBite Scale-Up — Multi-Channel Subscription Funnel');
    setPlatforms(['Google Ads', 'Instagram', 'WhatsApp']);
    setBudget('40000');
    setObjective('Increase sales and weekly meal plan subscriptions');
    setTargetAudience('Repeat healthy lunch buyers & corporate office clusters in Bengaluru');
    setDurationDays('45');
    setNotes(
      'Third campaign building on lessons retained from Campaign 1 and Campaign 2 outcomes.'
    );
  };

  useEffect(() => {
    const preset = searchParams.get('preset');
    if (preset === 'freshbite2') {
      loadFreshBiteCampaign2();
    } else if (preset === 'freshbite3') {
      loadFreshBiteCampaign3();
    } else if (activeBusiness && !targetAudience) {
      setTargetAudience(activeBusiness.targetAudience);
    }
  }, [searchParams, activeBusiness]);

  const togglePlatform = (platform: string) => {
    setPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handleSubmit = async (e: React.FormEvent, autoAnalyze: boolean) => {
    e.preventDefault();
    if (!activeBusiness) {
      setError('Please create or select a business profile first.');
      return;
    }
    if (platforms.length === 0) {
      setError('Select at least one marketing platform.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await api.createCampaign({
        businessId: activeBusiness.businessId,
        title,
        platforms,
        budget: Number(budget),
        currency: activeBusiness.currency,
        objective,
        targetAudience,
        durationDays: Number(durationDays),
        notes,
        dataOrigin: 'user_entered',
      });

      if (autoAnalyze) {
        navigate(`/analysis/${res.campaign.campaignId}?autorun=1`);
      } else {
        navigate('/campaigns');
      }
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Demo Presets Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-[#141133] dark:text-[#F8F3E9]">
            Campaign Requirements (User Input)
          </h2>
          <p className="text-xs text-[#646175] dark:text-[#A6A3B8]">
            Active Business: {activeBusiness?.name || 'None selected'} ({activeBusiness?.currency || 'INR'})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadFreshBiteCampaign2}
            className="rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#1E1850] transition-colors hover:bg-[#EFEAE0] whitespace-nowrap dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#E5B85C] dark:hover:bg-[#20294E]"
          >
            Preset: FreshBite Campaign 2 (₹30,000)
          </button>
          <button
            type="button"
            onClick={loadFreshBiteCampaign3}
            className="rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#1E1850] transition-colors hover:bg-[#EFEAE0] whitespace-nowrap dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#E5B85C] dark:hover:bg-[#20294E]"
          >
            Preset: FreshBite Campaign 3 (₹40,000)
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={(e) => handleSubmit(e, true)}
        className="space-y-5 rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]"
      >
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
            Campaign Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., FreshBite Q2 Recovery — High-Intent Search & Retargeting"
            className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
        </div>

        <div>
          <span className="mb-2 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
            Target Marketing Platforms
          </span>
          <div className="flex flex-wrap gap-2">
            {PLATFORM_OPTIONS.map((platform) => {
              const selected = platforms.includes(platform);
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => togglePlatform(platform)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selected
                      ? 'border-[#2A226B] bg-[#2A226B] text-white dark:border-[#D4A84F] dark:bg-[#D4A84F] dark:text-[#0E0B22] font-semibold'
                      : 'border-[#DFD8C8] bg-[#FAF8F4] text-[#3D3B4F] hover:bg-[#EFEAE0] dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-[#C5C2D4] dark:hover:bg-[#171E3A]'
                  }`}
                >
                  {platform}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Budget ({activeBusiness?.currency || 'INR'})
            </label>
            <input
              type="number"
              min="1"
              required
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 font-mono text-sm tabular-nums text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Duration (Days)
            </label>
            <input
              type="number"
              min="1"
              max="365"
              required
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 font-mono text-sm tabular-nums text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Primary Objective
            </label>
            <input
              type="text"
              required
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="e.g., Increase sales"
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
            Target Audience Segment
          </label>
          <input
            type="text"
            required
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="Who should this campaign reach?"
            className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
            Strategy Notes & Constraints
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any specific creative ideas, offers, or constraints for the AI agent to evaluate"
            className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EFEAE0] pt-4 dark:border-[#1E2540]">
          <button
            type="button"
            disabled={submitting}
            onClick={(e) => handleSubmit(e, false)}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-[#DFD8C8] bg-white px-4 py-2 text-xs font-semibold text-[#1E1850] transition-colors hover:bg-[#FAF8F4] disabled:opacity-60 dark:border-[#283154] dark:bg-[#171E3A] dark:text-[#F3EFE6] dark:hover:bg-[#20294E]"
          >
            <PlusCircle className="h-4 w-4" />
            Save Draft Only
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#2A226B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E1850] disabled:opacity-60 dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
          >
            <Brain className="h-4 w-4" />
            {submitting ? 'Creating Campaign...' : 'Create & Run AI Decision Analysis'}
          </button>
        </div>
      </form>
    </div>
  );
}
