import { z } from 'zod';

export const BusinessInputSchema = z.object({
  businessId: z.string().trim().min(2).max(80).optional(),
  name: z.string().trim().min(2, 'Business name is required').max(120),
  industry: z.string().trim().min(2, 'Industry is required').max(120),
  location: z.string().trim().min(2, 'Location is required').max(120),
  targetAudience: z.string().trim().min(2, 'Target audience is required').max(300),
  primaryProducts: z.string().trim().min(2, 'Primary products are required').max(300),
  monthlyMarketingBudget: z.coerce.number().min(0, 'Budget must be non-negative'),
  currency: z.string().trim().min(1).max(10).default('INR'),
  description: z.string().trim().max(1000).optional().default(''),
});

export const CampaignInputSchema = z.object({
  businessId: z.string().trim().min(1, 'Business ID is required'),
  title: z.string().trim().min(2, 'Campaign title is required').max(160),
  platforms: z.array(z.string().trim().min(1)).min(1, 'Select at least one marketing platform'),
  budget: z.coerce.number().positive('Budget must be greater than zero'),
  currency: z.string().trim().min(1).max(10).optional(),
  objective: z.string().trim().min(2, 'Campaign objective is required').max(200),
  targetAudience: z.string().trim().min(2, 'Target audience is required').max(300),
  durationDays: z.coerce.number().int().min(1).max(365).default(30),
  notes: z.string().trim().max(1500).optional().default(''),
  dataOrigin: z.enum(['sample_demo', 'user_entered']).optional().default('user_entered'),
});

export const AnalyzeRequestSchema = z.object({
  campaignId: z.string().trim().min(1, 'campaignId is required'),
});

export const OutcomeInputSchema = z.object({
  campaignId: z.string().trim().min(1, 'campaignId is required'),
  actualSales: z.coerce.number().min(0, 'Actual sales cannot be negative'),
  actualSpend: z.coerce.number().min(0, 'Actual spend cannot be negative'),
  leadsGenerated: z.coerce.number().int().min(0).default(0),
  conversions: z.coerce.number().int().min(0).default(0),
  outcomeStatus: z.enum(['successful', 'unsuccessful', 'partial']),
  customerFeedback: z.string().trim().min(5, 'Customer feedback is required').max(2000),
  lessonsLearned: z.string().trim().min(5, 'Lessons learned summary is required').max(2000),
  dataOrigin: z.enum(['sample_demo', 'user_entered']).optional().default('user_entered'),
});

export const MemoryRecallSchema = z.object({
  businessId: z.string().trim().optional(),
  query: z.string().trim().min(2, 'Search query is required').max(500),
  budget: z.enum(['low', 'mid', 'high']).optional().default('mid'),
});

export const MemoryReflectSchema = z.object({
  businessId: z.string().trim().optional(),
  query: z.string().trim().min(2, 'Reflection question is required').max(500),
  context: z.string().trim().max(1000).optional(),
});
