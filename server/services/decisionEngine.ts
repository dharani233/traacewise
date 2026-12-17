import {
  getBusinessById,
  getCampaignById,
  getOutcomeByCampaignId,
  listCampaigns,
  listOutcomes,
  listRecommendations,
  saveOutcomeRecord,
  saveRecommendationRecord,
  seedFreshBiteBaseRecords,
  updateCampaignStatus,
} from './dataStore';
import {
  ensureBusinessBank,
  IntegrationNotConfiguredError,
  recallCampaignMemories,
  reflectOnCampaigns,
  retainCampaignOutcome,
} from '../integrations/hindsight';
import { generateCampaignRecommendation } from '../integrations/groq';
import { getEnvConfig } from '../config/env';

export async function seedDemoAndSyncHindsight() {
  const { business, campaign1, outcome1 } = await seedFreshBiteBaseRecords();
  const { hindsightApiKey } = getEnvConfig();

  let updatedOutcome = outcome1;
  if (hindsightApiKey && !outcome1.hindsightRetained) {
    const retainRes = await retainCampaignOutcome({
      business,
      campaignId: campaign1.campaignId,
      campaignTitle: campaign1.title,
      platforms: campaign1.platforms,
      budget: campaign1.budget,
      currency: campaign1.currency,
      objective: campaign1.objective,
      targetAudience: campaign1.targetAudience,
      actualSales: outcome1.actualSales,
      actualSpend: outcome1.actualSpend,
      leadsGenerated: outcome1.leadsGenerated,
      conversions: outcome1.conversions,
      roiPercent: outcome1.roiPercent,
      outcomeStatus: outcome1.outcomeStatus,
      customerFeedback: outcome1.customerFeedback,
      lessonsLearned: outcome1.lessonsLearned,
      dataOrigin: outcome1.dataOrigin,
      submittedAt: outcome1.submittedAt,
    });

    updatedOutcome = await saveOutcomeRecord({
      ...outcome1,
      hindsightRetained: retainRes.retained,
      hindsightOperationId: retainRes.operationId || undefined,
      hindsightDocumentId: retainRes.documentId,
      hindsightError: retainRes.error || undefined,
    });
  }

  return { business, campaign1, outcome1: updatedOutcome };
}

export async function analyzeCampaignWithHindsightAndGroq(campaignId: string) {
  const campaign = await getCampaignById(campaignId);
  if (!campaign) {
    const error = new Error(`Campaign "${campaignId}" was not found.`);
    (error as { statusCode?: number }).statusCode = 404;
    throw error;
  }

  const business = await getBusinessById(campaign.businessId);
  if (!business) {
    const error = new Error(`Business "${campaign.businessId}" was not found.`);
    (error as { statusCode?: number }).statusCode = 404;
    throw error;
  }

  const { hindsightApiKey, groqApiKey } = getEnvConfig();
  const missingSecrets: string[] = [];
  if (!hindsightApiKey) missingSecrets.push('HINDSIGHT_API_KEY');
  if (!groqApiKey) missingSecrets.push('GROQ_API_KEY');

  if (missingSecrets.length > 0) {
    throw new IntegrationNotConfiguredError(
      'INTEGRATION_NOT_CONFIGURED',
      missingSecrets.join(', '),
      `Cannot run Hindsight + Groq decision analysis without required secrets: ${missingSecrets.join(', ')}. Configure them in Google AI Studio -> Settings -> Secrets.`
    );
  }

  // Ensure any completed sample/user outcomes for this business that weren't retained yet are retained first
  const pastOutcomes = await listOutcomes(business.businessId);
  for (const pastOut of pastOutcomes) {
    if (!pastOut.hindsightRetained) {
      const pastCamp = await getCampaignById(pastOut.campaignId);
      if (pastCamp) {
        const res = await retainCampaignOutcome({
          business,
          campaignId: pastCamp.campaignId,
          campaignTitle: pastCamp.title,
          platforms: pastCamp.platforms,
          budget: pastCamp.budget,
          currency: pastCamp.currency,
          objective: pastCamp.objective,
          targetAudience: pastCamp.targetAudience,
          actualSales: pastOut.actualSales,
          actualSpend: pastOut.actualSpend,
          leadsGenerated: pastOut.leadsGenerated,
          conversions: pastOut.conversions,
          roiPercent: pastOut.roiPercent,
          outcomeStatus: pastOut.outcomeStatus,
          customerFeedback: pastOut.customerFeedback,
          lessonsLearned: pastOut.lessonsLearned,
          dataOrigin: pastOut.dataOrigin,
          submittedAt: pastOut.submittedAt,
        });
        if (res.retained) {
          await saveOutcomeRecord({
            ...pastOut,
            hindsightRetained: true,
            hindsightOperationId: res.operationId || undefined,
            hindsightDocumentId: res.documentId,
            hindsightError: undefined,
          });
        }
      }
    }
  }

  // Step 1: Ensure Hindsight Bank exists
  await ensureBusinessBank(business);

  // Step 2: RECALL relevant historical experiences from Hindsight
  const recallQuery = [
    `Past marketing campaigns for ${business.name}`,
    `platforms ${campaign.platforms.join(', ')}`,
    `objective ${campaign.objective}`,
    `budget ${campaign.currency} ${campaign.budget}`,
    `sales outcomes ROI mistakes lessons`,
  ].join(' | ');

  const recallBundle = await recallCampaignMemories(business.hindsightBankId, recallQuery, {
    budget: 'mid',
    maxTokens: 4096,
  });

  // Step 3: REFLECT on past outcomes and mistakes using Hindsight
  const reflectQuery = `Based on all past marketing campaigns for ${business.name}, what patterns, mistakes, channel performances, and budget lessons should guide this new ${campaign.currency} ${campaign.budget} campaign on ${campaign.platforms.join(' + ')} with objective "${campaign.objective}"?`;
  const reflectBundle = await reflectOnCampaigns(
    business.hindsightBankId,
    reflectQuery,
    `Target audience: ${campaign.targetAudience}. Campaign title: ${campaign.title}.`
  );

  // Step 4: RECOMMEND using Groq AI grounded in Hindsight Recall + Reflect
  const { recommendation, modelUsed } = await generateCampaignRecommendation({
    business,
    campaignRequirements: {
      title: campaign.title,
      platforms: campaign.platforms,
      budget: campaign.budget,
      currency: campaign.currency,
      objective: campaign.objective,
      targetAudience: campaign.targetAudience,
      durationDays: campaign.durationDays,
      notes: campaign.notes,
    },
    recalledMemories: recallBundle.memories,
    hindsightReflectionText: reflectBundle.text,
  });

  // Step 5: Persist Recommendation History
  const savedRecommendation = await saveRecommendationRecord({
    businessId: business.businessId,
    campaignId: campaign.campaignId,
    businessRequirements: {
      title: campaign.title,
      platforms: campaign.platforms,
      budget: campaign.budget,
      currency: campaign.currency,
      objective: campaign.objective,
      targetAudience: campaign.targetAudience,
      durationDays: campaign.durationDays,
      notes: campaign.notes,
    },
    recalledMemories: recallBundle.memories,
    hindsightReflection: {
      text: reflectBundle.text,
      basedOnCount: reflectBundle.basedOnFacts.length,
      basedOnFacts: reflectBundle.basedOnFacts,
    },
    aiRecommendation: recommendation,
    modelUsed,
    dataOrigin: campaign.dataOrigin,
  });

  return savedRecommendation;
}

export async function recordCampaignOutcomeAndRetain(input: {
  campaignId: string;
  actualSales: number;
  actualSpend: number;
  leadsGenerated: number;
  conversions: number;
  outcomeStatus: 'successful' | 'unsuccessful' | 'partial';
  customerFeedback: string;
  lessonsLearned: string;
  dataOrigin?: 'sample_demo' | 'user_entered';
}) {
  const campaign = await getCampaignById(input.campaignId);
  if (!campaign) {
    const error = new Error(`Campaign "${input.campaignId}" was not found.`);
    (error as { statusCode?: number }).statusCode = 404;
    throw error;
  }

  const business = await getBusinessById(campaign.businessId);
  if (!business) {
    const error = new Error(`Business "${campaign.businessId}" was not found.`);
    (error as { statusCode?: number }).statusCode = 404;
    throw error;
  }

  const roiPercent =
    input.actualSpend > 0
      ? Math.round(((input.actualSales - input.actualSpend) / input.actualSpend) * 1000) / 10
      : 0;

  const submittedAt = new Date();

  // Retain experience into Hindsight AI
  const retainRes = await retainCampaignOutcome({
    business,
    campaignId: campaign.campaignId,
    campaignTitle: campaign.title,
    platforms: campaign.platforms,
    budget: campaign.budget,
    currency: campaign.currency,
    objective: campaign.objective,
    targetAudience: campaign.targetAudience,
    actualSales: input.actualSales,
    actualSpend: input.actualSpend,
    leadsGenerated: input.leadsGenerated,
    conversions: input.conversions,
    roiPercent,
    outcomeStatus: input.outcomeStatus,
    customerFeedback: input.customerFeedback,
    lessonsLearned: input.lessonsLearned,
    dataOrigin: input.dataOrigin || campaign.dataOrigin,
    submittedAt,
  });

  const savedOutcome = await saveOutcomeRecord({
    campaignId: campaign.campaignId,
    businessId: business.businessId,
    actualSales: input.actualSales,
    actualSpend: input.actualSpend,
    leadsGenerated: input.leadsGenerated,
    conversions: input.conversions,
    roiPercent,
    outcomeStatus: input.outcomeStatus,
    customerFeedback: input.customerFeedback,
    lessonsLearned: input.lessonsLearned,
    hindsightRetained: retainRes.retained,
    hindsightOperationId: retainRes.operationId || undefined,
    hindsightDocumentId: retainRes.documentId,
    hindsightError: retainRes.error || undefined,
    dataOrigin: input.dataOrigin || campaign.dataOrigin,
    submittedAt,
  });

  await updateCampaignStatus(campaign.campaignId, 'completed');

  return {
    outcome: savedOutcome,
    hindsightRetain: retainRes,
  };
}

export async function buildBusinessInsights(businessId?: string) {
  const business = await getBusinessById(businessId);
  const campaigns = await listCampaigns(business?.businessId);
  const outcomes = await listOutcomes(business?.businessId);
  const recommendations = await listRecommendations(business?.businessId);

  const outcomeByCampaign = new Map(outcomes.map((o) => [o.campaignId, o]));
  const recByCampaign = new Map<string, number>();
  for (const r of recommendations) {
    recByCampaign.set(r.campaignId, (recByCampaign.get(r.campaignId) || 0) + 1);
  }

  let totalBudget = 0;
  let totalActualSpend = 0;
  let totalActualSales = 0;
  let successfulCount = 0;
  let unsuccessfulCount = 0;
  let partialCount = 0;

  const platformStats = new Map<
    string,
    { platform: string; campaigns: number; spend: number; sales: number; wins: number; losses: number }
  >();

  const campaignTimeline = campaigns
    .slice()
    .reverse()
    .map((c) => {
      const outcome = outcomeByCampaign.get(c.campaignId) || null;
      totalBudget += c.budget;
      if (outcome) {
        totalActualSpend += outcome.actualSpend;
        totalActualSales += outcome.actualSales;
        if (outcome.outcomeStatus === 'successful') successfulCount += 1;
        else if (outcome.outcomeStatus === 'unsuccessful') unsuccessfulCount += 1;
        else partialCount += 1;
      }

      const share = c.platforms.length > 0 ? 1 / c.platforms.length : 1;
      for (const p of c.platforms) {
        const entry = platformStats.get(p) || {
          platform: p,
          campaigns: 0,
          spend: 0,
          sales: 0,
          wins: 0,
          losses: 0,
        };
        entry.campaigns += 1;
        entry.spend += outcome ? Math.round(outcome.actualSpend * share) : Math.round(c.budget * share);
        entry.sales += outcome ? Math.round(outcome.actualSales * share) : 0;
        if (outcome?.outcomeStatus === 'successful') entry.wins += 1;
        if (outcome?.outcomeStatus === 'unsuccessful') entry.losses += 1;
        platformStats.set(p, entry);
      }

      return {
        campaignId: c.campaignId,
        title: c.title,
        platforms: c.platforms,
        budget: c.budget,
        actualSpend: outcome?.actualSpend ?? null,
        actualSales: outcome?.actualSales ?? null,
        roiPercent: outcome?.roiPercent ?? null,
        status: c.status,
        outcomeStatus: outcome?.outcomeStatus ?? null,
        hindsightRetained: outcome?.hindsightRetained ?? false,
        dataOrigin: c.dataOrigin,
        analysesCount: recByCampaign.get(c.campaignId) || 0,
        createdAt: c.createdAt,
      };
    });

  const overallRoi =
    totalActualSpend > 0
      ? Math.round(((totalActualSales - totalActualSpend) / totalActualSpend) * 1000) / 10
      : 0;

  return {
    business,
    summary: {
      totalCampaigns: campaigns.length,
      totalDecisions: recommendations.length,
      completedCampaigns: outcomes.length,
      successfulCampaigns: successfulCount,
      failedCampaigns: unsuccessfulCount,
      partialCampaigns: partialCount,
      totalPlannedBudget: totalBudget,
      totalActualSpend,
      totalActualSales,
      overallRoiPercent: overallRoi,
      retainedMemoriesCount: outcomes.filter((o) => o.hindsightRetained).length,
    },
    campaignTimeline,
    platformBreakdown: Array.from(platformStats.values()),
    lessonsLog: outcomes.map((o) => ({
      outcomeId: o.outcomeId,
      campaignId: o.campaignId,
      outcomeStatus: o.outcomeStatus,
      roiPercent: o.roiPercent,
      lessonsLearned: o.lessonsLearned,
      customerFeedback: o.customerFeedback,
      hindsightRetained: o.hindsightRetained,
      dataOrigin: o.dataOrigin,
      submittedAt: o.submittedAt,
    })),
    recentDecisions: recommendations.slice(0, 10),
  };
}
