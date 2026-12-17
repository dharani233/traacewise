import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { api, extractApiError } from '../services/api';
import { useWorkspace } from '../contexts/WorkspaceContext';
import { ProvenanceLabel } from '../components/ProvenanceLabel';

export default function BusinessProfilePage() {
  const { activeBusiness, refreshWorkspace } = useWorkspace();
  const [mode, setMode] = useState<'edit' | 'new'>('edit');
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [primaryProducts, setPrimaryProducts] = useState('');
  const [monthlyMarketingBudget, setMonthlyMarketingBudget] = useState('100000');
  const [currency, setCurrency] = useState('INR');
  const [description, setDescription] = useState('');

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'edit' && activeBusiness) {
      setName(activeBusiness.name);
      setIndustry(activeBusiness.industry);
      setLocation(activeBusiness.location);
      setTargetAudience(activeBusiness.targetAudience);
      setPrimaryProducts(activeBusiness.primaryProducts);
      setMonthlyMarketingBudget(String(activeBusiness.monthlyMarketingBudget));
      setCurrency(activeBusiness.currency);
      setDescription(activeBusiness.description || '');
    } else if (mode === 'new') {
      setName('');
      setIndustry('');
      setLocation('');
      setTargetAudience('');
      setPrimaryProducts('');
      setMonthlyMarketingBudget('50000');
      setCurrency('INR');
      setDescription('');
    }
  }, [activeBusiness, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setStatusMessage(null);

    try {
      const res = await api.saveBusiness({
        ...(mode === 'edit' && activeBusiness ? { businessId: activeBusiness.businessId } : {}),
        name,
        industry,
        location,
        targetAudience,
        primaryProducts,
        monthlyMarketingBudget: Number(monthlyMarketingBudget),
        currency,
        description,
      });

      await refreshWorkspace();
      setMode('edit');
      setStatusMessage(
        res.hindsightBankSynced
          ? `Business "${res.business.name}" saved and synced with Hindsight memory bank "${res.business.hindsightBankId}".`
          : `Business "${res.business.name}" saved. Hindsight bank sync pending (${res.hindsightBankError || 'configure HINDSIGHT_API_KEY'}).`
      );
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 rounded-lg border border-[#E5DFD2] bg-white p-5 dark:border-[#222947] dark:bg-[#11162B] sm:flex-row sm:items-center sm:justify-between">
        <div>
          {activeBusiness ? (
            <ProvenanceLabel
              kind={activeBusiness.dataOrigin === 'sample_demo' ? 'sample_demo' : 'user_entered'}
              extra={`Hindsight Bank: ${activeBusiness.hindsightBankId}`}
            />
          ) : null}
          <h2 className="mt-1 font-display text-lg font-semibold text-[#141133] dark:text-[#F8F3E9]">
            {mode === 'edit' && activeBusiness ? activeBusiness.name : 'Create New SMB Profile'}
          </h2>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-[#F2EDE3] p-1 dark:bg-[#0A0E1F]">
          <button
            type="button"
            onClick={() => setMode('edit')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'edit'
                ? 'bg-white text-[#1E1850] shadow-sm dark:bg-[#D4A84F] dark:text-[#0E0B22]'
                : 'text-[#646175] hover:text-[#141133] dark:text-[#A6A3B8] dark:hover:text-white'
            }`}
          >
            Edit Active Business
          </button>
          <button
            type="button"
            onClick={() => setMode('new')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'new'
                ? 'bg-white text-[#1E1850] shadow-sm dark:bg-[#D4A84F] dark:text-[#0E0B22]'
                : 'text-[#646175] hover:text-[#141133] dark:text-[#A6A3B8] dark:hover:text-white'
            }`}
          >
            + Add New Business
          </button>
        </div>
      </div>

      {statusMessage ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p>{statusMessage}</p>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg border border-[#E5DFD2] bg-white p-6 dark:border-[#222947] dark:bg-[#11162B]"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Business Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., FreshBite Foods"
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Industry / Category
            </label>
            <input
              type="text"
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g., Healthy Meal Bowls & Food Delivery"
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
              Location / Market
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Bengaluru, India"
              className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
                Monthly Marketing Budget
              </label>
              <input
                type="number"
                min="0"
                required
                value={monthlyMarketingBudget}
                onChange={(e) => setMonthlyMarketingBudget(e.target.value)}
                className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 font-mono text-sm tabular-nums text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
            Primary Products / Services
          </label>
          <input
            type="text"
            required
            value={primaryProducts}
            onChange={(e) => setPrimaryProducts(e.target.value)}
            placeholder="e.g., Roasted Veggie Bowls, High-Protein Meal Subscriptions"
            className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
            Target Customer Audience
          </label>
          <textarea
            rows={2}
            required
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="Describe your ideal customers, age range, and buying intent"
            className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#3D3B4F] dark:text-[#C5C2D4]">
            Business Context & Notes
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional context on margins, seasonality, or past challenges"
            className="w-full rounded-md border border-[#DFD8C8] bg-[#FAF8F4] px-3 py-2 text-sm text-[#141133] focus:border-[#2A226B] focus:outline-none dark:border-[#262E4E] dark:bg-[#0B0F21] dark:text-white dark:focus:border-[#D4A84F]"
          />
        </div>

        <div className="flex justify-end border-t border-[#EFEAE0] pt-4 dark:border-[#1E2540]">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#2A226B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E1850] disabled:opacity-60 dark:bg-[#D4A84F] dark:text-[#0E0B22] dark:hover:bg-[#E3BA65]"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving Profile...' : mode === 'edit' ? 'Save Business Profile' : 'Create Business Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
