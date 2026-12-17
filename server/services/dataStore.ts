import crypto from 'crypto';
import { BusinessModel, type IBusiness } from '../models/Business';
import { CampaignModel, type ICampaign } from '../models/Campaign';
import { CampaignOutcomeModel, type ICampaignOutcome } from '../models/CampaignOutcome';
import {
  RecommendationHistoryModel,
  type IRecommendationHistory,
} from '../models/RecommendationHistory';
import { isMongoConnected } from '../integrations/mongodb';

export type StorageMode = 'mongodb_atlas' | 'ephemeral_preview';

interface MemoryFallbackStore {
  businesses: Map<string, IBusiness>;
  campaigns: Map<string, ICampaign>;
  outcomes: Map<string, ICampaignOutcome>;
  recommendations: Map<string, IRecommendationHistory>;
  seeded: boolean;
}

const fallbackStore: MemoryFallbackStore = {
  businesses: new Map(),
  campaigns: new Map(),
  outcomes: new Map(),
  recommendations: new Map(),
  seeded: false,
};

export function getStorageMode(): StorageMode {
  return isMongoConnected() ? 'mongodb_atlas' : 'ephemeral_preview';
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function toPlainObject<T>(doc: unknown): T {
  if (doc && typeof (doc as { toObject?: () => unknown }).toObject === 'function') {
    return (doc as { toObject: () => T }).toObject();
  }
  return doc as T;
}

export async function listBusinesses(): Promise<IBusiness[]> {
  if (isMongoConnected()) {
    const docs = await BusinessModel.find().sort({ createdAt: 1 }).lean();
    return docs as unknown as IBusiness[];
  }
  return Array.from(fallbackStore.businesses.values()).sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

export async function getBusinessById(businessId?: string): Promise<IBusiness | null> {
  if (isMongoConnected()) {
    if (businessId) {
      const doc = await BusinessModel.findOne({ businessId }).lean();
      return (doc as unknown as IBusiness) || null;
    }
    const first = await BusinessModel.findOne().sort({ createdAt: 1 }).lean();
    return (first as unknown as IBusiness) || null;
  }

  if (businessId) {
    return fallbackStore.businesses.get(businessId) || null;
  }
  const all = Array.from(fallbackStore.businesses.values());
  return all[0] || null;
}

export async function upsertBusiness(input: {
  businessId?: string;
  name: string;
  industry: string;
  location: string;
  targetAudience: string;
  primaryProducts: string;
  monthlyMarketingBudget: number;
  currency: string;
  description?: string;
  dataOrigin?: 'sample_demo' | 'user_entered';
}): Promise<IBusiness> {
  const businessId = input.businessId || `biz_${input.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24)}_${crypto.randomBytes(2).toString('hex')}`;
  const hindsightBankId = `tracewise-${businessId.replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase()}`;
  const now = new Date();

  if (isMongoConnected()) {
    const existing = await BusinessModel.findOne({ businessId });
    if (existing) {
      existing.name = input.name;
      existing.industry = input.industry;
      existing.location = input.location;
      existing.targetAudience = input.targetAudience;
      existing.primaryProducts = input.primaryProducts;
      existing.monthlyMarketingBudget = input.monthlyMarketingBudget;
      existing.currency = input.currency;
      existing.description = input.description || '';
      await existing.save();
      return toPlainObject<IBusiness>(existing);
    }
    const created = await BusinessModel.create({
      businessId,
      name: input.name,
      industry: input.industry,
      location: input.location,
      targetAudience: input.targetAudience,
      primaryProducts: input.primaryProducts,
      monthlyMarketingBudget: input.monthlyMarketingBudget,
      currency: input.currency,
      hindsightBankId,
      description: input.description || '',
      dataOrigin: input.dataOrigin || 'user_entered',
    });
    return toPlainObject<IBusiness>(created);
  }

  const existing = fallbackStore.businesses.get(businessId);
  const record: IBusiness = {
    businessId,
    name: input.name,
    industry: input.industry,
    location: input.location,
    targetAudience: input.targetAudience,
    primaryProducts: input.primaryProducts,
    monthlyMarketingBudget: input.monthlyMarketingBudget,
    currency: input.currency,
    hindsightBankId: existing?.hindsightBankId || hindsightBankId,
    description: input.description || '',
    dataOrigin: existing?.dataOrigin || input.dataOrigin || 'user_entered',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  fallbackStore.businesses.set(businessId, record);
  return record;
}

export async function createCampaignRecord(input: {
  campaignId?: string;
  businessId: string;
  title: string;
  platforms: string[];
  budget: number;
  currency: string;
  objective: string;
  targetAudience: string;
  durationDays: number;
  notes?: string;
  status?: 'planned' | 'active' | 'completed';
  dataOrigin?: 'sample_demo' | 'user_entered';
}): Promise<ICampaign> {
  const campaignId = input.campaignId || generateId('cmp');
  const now = new Date();

  if (isMongoConnected()) {
    const existing = await CampaignModel.findOne({ campaignId });
    if (existing) {
      return toPlainObject<ICampaign>(existing);
    }
    const created = await CampaignModel.create({
      campaignId,
      businessId: input.businessId,
      title: input.title,
      platforms: input.platforms,
      budget: input.budget,
      currency: input.currency,
      objective: input.objective,
      targetAudience: input.targetAudience,
      durationDays: input.durationDays,
      notes: input.notes || '',
      status: input.status || 'planned',
      dataOrigin: input.dataOrigin || 'user_entered',
    });
    return toPlainObject<ICampaign>(created);
  }

  const record: ICampaign = {
    campaignId,
    businessId: input.businessId,
    title: input.title,
    platforms: input.platforms,
    budget: input.budget,
    currency: input.currency,
    objective: input.objective,
    targetAudience: input.targetAudience,
    durationDays: input.durationDays,
    notes: input.notes || '',
    status: input.status || 'planned',
    dataOrigin: input.dataOrigin || 'user_entered',
    createdAt: now,
    updatedAt: now,
  };
  fallbackStore.campaigns.set(campaignId, record);
  return record;
}

export async function updateCampaignStatus(
  campaignId: string,
  status: 'planned' | 'active' | 'completed'
): Promise<ICampaign | null> {
  if (isMongoConnected()) {
    const updated = await CampaignModel.findOneAndUpdate(
      { campaignId },
      { $set: { status } },
      { new: true }
    ).lean();
    return (updated as unknown as ICampaign) || null;
  }

  const existing = fallbackStore.campaigns.get(campaignId);
  if (!existing) return null;
  existing.status = status;
  existing.updatedAt = new Date();
  fallbackStore.campaigns.set(campaignId, existing);
  return existing;
}

export async function listCampaigns(businessId?: string): Promise<ICampaign[]> {
  if (isMongoConnected()) {
    const filter = businessId ? { businessId } : {};
    const docs = await CampaignModel.find(filter).sort({ createdAt: -1 }).lean();
    return docs as unknown as ICampaign[];
  }
  return Array.from(fallbackStore.campaigns.values())
    .filter((c) => !businessId || c.businessId === businessId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getCampaignById(campaignId: string): Promise<ICampaign | null> {
  if (isMongoConnected()) {
    const doc = await CampaignModel.findOne({ campaignId }).lean();
    return (doc as unknown as ICampaign) || null;
  }
  return fallbackStore.campaigns.get(campaignId) || null;
}

export async function saveOutcomeRecord(
  input: Omit<ICampaignOutcome, 'outcomeId' | 'createdAt' | 'updatedAt'> & { outcomeId?: string }
): Promise<ICampaignOutcome> {
  const outcomeId = input.outcomeId || generateId('out');
  const now = new Date();

  if (isMongoConnected()) {
    const existing = await CampaignOutcomeModel.findOne({ campaignId: input.campaignId });
    if (existing) {
      Object.assign(existing, input, { outcomeId: existing.outcomeId });
      await existing.save();
      return toPlainObject<ICampaignOutcome>(existing);
    }
    const created = await CampaignOutcomeModel.create({
      ...input,
      outcomeId,
    });
    return toPlainObject<ICampaignOutcome>(created);
  }

  const existing = Array.from(fallbackStore.outcomes.values()).find(
    (o) => o.campaignId === input.campaignId
  );
  const record: ICampaignOutcome = {
    ...input,
    outcomeId: existing?.outcomeId || outcomeId,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  fallbackStore.outcomes.set(record.outcomeId, record);
  return record;
}

export async function listOutcomes(businessId?: string): Promise<ICampaignOutcome[]> {
  if (isMongoConnected()) {
    const filter = businessId ? { businessId } : {};
    const docs = await CampaignOutcomeModel.find(filter).sort({ submittedAt: -1 }).lean();
    return docs as unknown as ICampaignOutcome[];
  }
  return Array.from(fallbackStore.outcomes.values())
    .filter((o) => !businessId || o.businessId === businessId)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}

export async function getOutcomeByCampaignId(campaignId: string): Promise<ICampaignOutcome | null> {
  if (isMongoConnected()) {
    const doc = await CampaignOutcomeModel.findOne({ campaignId }).lean();
    return (doc as unknown as ICampaignOutcome) || null;
  }
  return (
    Array.from(fallbackStore.outcomes.values()).find((o) => o.campaignId === campaignId) || null
  );
}

export async function saveRecommendationRecord(
  input: Omit<IRecommendationHistory, 'recommendationId' | 'createdAt' | 'updatedAt'>
): Promise<IRecommendationHistory> {
  const recommendationId = generateId('rec');
  const now = new Date();

  if (isMongoConnected()) {
    const created = await RecommendationHistoryModel.create({
      ...input,
      recommendationId,
    });
    return toPlainObject<IRecommendationHistory>(created);
  }

  const record: IRecommendationHistory = {
    ...input,
    recommendationId,
    createdAt: now,
    updatedAt: now,
  };
  fallbackStore.recommendations.set(recommendationId, record);
  return record;
}

export async function listRecommendations(
  businessId?: string,
  campaignId?: string
): Promise<IRecommendationHistory[]> {
  if (isMongoConnected()) {
    const filter: Record<string, string> = {};
    if (businessId) filter.businessId = businessId;
    if (campaignId) filter.campaignId = campaignId;
    const docs = await RecommendationHistoryModel.find(filter).sort({ createdAt: -1 }).lean();
    return docs as unknown as IRecommendationHistory[];
  }
  return Array.from(fallbackStore.recommendations.values())
    .filter((r) => (!businessId || r.businessId === businessId) && (!campaignId || r.campaignId === campaignId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function seedFreshBiteBaseRecords(): Promise<{
  business: IBusiness;
  campaign1: ICampaign;
  outcome1: ICampaignOutcome;
}> {
  const business = await upsertBusiness({
    businessId: 'biz_freshbite_foods',
    name: 'FreshBite Foods',
    industry: 'Healthy Meal Bowls & Artisanal Food Delivery',
    location: 'Bengaluru, India',
    targetAudience: 'Urban working professionals aged 24-40 seeking quick nutritious weekday lunches',
    primaryProducts: 'Roasted Veggie & Quinoa Bowls, High-Protein Meal Subscriptions, Cold-Pressed Juices',
    monthlyMarketingBudget: 100000,
    currency: 'INR',
    description:
      'Sample SMB demonstration business showcasing persistent decision learning from Campaign 1 through Campaign 3.',
    dataOrigin: 'sample_demo',
  });

  let campaign1 = await getCampaignById('cmp_freshbite_01');
  if (!campaign1) {
    campaign1 = await createCampaignRecord({
      campaignId: 'cmp_freshbite_01',
      businessId: business.businessId,
      title: 'FreshBite Launch Awareness — Instagram Single-Channel Push',
      platforms: ['Instagram'],
      budget: 50000,
      currency: 'INR',
      objective: 'Increase sales',
      targetAudience: 'Broad Bengaluru lifestyle & fitness Instagram users aged 20-45',
      durationDays: 30,
      notes:
        'Sample baseline campaign: allocated 100% of ₹50,000 budget solely to Instagram awareness reels without local search capture.',
      status: 'completed',
      dataOrigin: 'sample_demo',
    });
  }

  let outcome1 = await getOutcomeByCampaignId('cmp_freshbite_01');
  if (!outcome1) {
    outcome1 = await saveOutcomeRecord({
      outcomeId: 'out_freshbite_01',
      campaignId: campaign1.campaignId,
      businessId: business.businessId,
      actualSales: 10000,
      actualSpend: 50000,
      leadsGenerated: 145,
      conversions: 28,
      roiPercent: -80,
      outcomeStatus: 'unsuccessful',
      customerFeedback:
        'Instagram reels generated high vanity views, but cold audiences scrolled past without immediate ordering intent. Users searching for "healthy lunch delivery near me" never saw FreshBite.',
      lessonsLearned:
        'Do not invest the entire budget into single-channel Instagram broad awareness. Pair social creative with high-intent Google Search capture and test smaller ₹15,000–₹30,000 segmented budgets first.',
      hindsightRetained: false,
      dataOrigin: 'sample_demo',
      submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
    });
  }

  fallbackStore.seeded = true;
  return { business, campaign1, outcome1 };
}

export async function resetFreshBiteDemo(): Promise<void> {
  if (isMongoConnected()) {
    await BusinessModel.deleteMany({ businessId: 'biz_freshbite_foods' });
    await CampaignModel.deleteMany({ businessId: 'biz_freshbite_foods' });
    await CampaignOutcomeModel.deleteMany({ businessId: 'biz_freshbite_foods' });
    await RecommendationHistoryModel.deleteMany({ businessId: 'biz_freshbite_foods' });
  } else {
    fallbackStore.businesses.clear();
    fallbackStore.campaigns.clear();
    fallbackStore.outcomes.clear();
    fallbackStore.recommendations.clear();
    fallbackStore.seeded = false;
  }
  await seedFreshBiteBaseRecords();
}
