import { z } from "zod";

export const searchRuleSchema = z.object({
  rowNumber: z.number(),
  enabled: z.boolean(),
  searchTerm: z.string().min(1),
  minimumDiscount: z.number().optional(),
  maximumPrice: z.number().optional(),
  minimumRating: z.number().optional(),
  minimumReviews: z.number().int().optional(),
  creatorConnectionsRequired: z.boolean().optional(),
  minimumCommission: z.number().optional(),
  repostCooldownDays: z.number().int().optional(),
  maxPostsPerDay: z.number().int().optional(),
  categoryInclude: z.string().optional(),
  categoryExclude: z.string().optional(),
  minimumSalesRank: z.number().int().optional(),
  maximumSalesRank: z.number().int().optional(),
  maximumDealAgeHours: z.number().optional(),
});

export type SearchRule = z.infer<typeof searchRuleSchema>;

export const settingsSchema = z.object({
  automationEnabled: z.boolean().default(false),
  amazonAssociateTag: z.string().optional(),
  facebookPageId: z.string().optional(),
  maximumPostsPerDay: z.number().int().positive().default(1),
  minimumMinutesBetweenPosts: z.number().int().nonnegative().default(60),
  defaultRepostCooldownDays: z.number().int().positive().default(45),
  defaultDealExpirationHours: z.number().positive().default(24),
  aiProvider: z.string().default("template"),
  aiModel: z.string().optional(),
  postTone: z.string().default("helpful"),
  creatorConnectionsRequiredByDefault: z.boolean().default(false),
  minimumCommissionByDefault: z.number().optional(),
  dryRun: z.boolean().default(true),
});

export type AutomationSettings = z.infer<typeof settingsSchema>;
