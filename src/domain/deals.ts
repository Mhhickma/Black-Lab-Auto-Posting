import type { SearchRule, AutomationSettings } from "./config.js";
import type { CreatorCampaign } from "./creatorConnections.js";

export interface ProductCandidate {
  asin: string;
  title: string;
  brand?: string;
  category?: string;
  imageUrl?: string;
  currentPrice?: number;
  averagePrice?: number;
  historicalLow?: number;
  discountPercent?: number;
  rating?: number;
  reviewCount?: number;
  salesRank?: number;
  dealDiscoveredAt: Date;
  dealAgeHours?: number;
  rawKeepaData?: unknown;
}

export interface QualificationContext {
  rule: SearchRule;
  settings: AutomationSettings;
  creatorCampaign?: CreatorCampaign;
  duplicate: DuplicateStatus;
}

export interface DuplicateStatus {
  postedWithinCooldown: boolean;
  alreadyProcessing: boolean;
  alreadyPostedSameDeal: boolean;
  commentPending: boolean;
  dailyLimitReached: boolean;
  spacingBlocked: boolean;
}

export interface QualificationResult {
  qualified: boolean;
  reasons: string[];
  blockingReasons: string[];
  warnings: string[];
}
