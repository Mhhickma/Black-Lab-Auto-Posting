import { describe, expect, it } from "vitest";
import { qualifyDeal } from "../src/services/qualification.js";
import type { DuplicateStatus, ProductCandidate } from "../src/domain/deals.js";

const product: ProductCandidate = {
  asin: "B0EXAMPLE1",
  title: "Countertop Ice Maker",
  category: "Kitchen",
  currentPrice: 79.99,
  discountPercent: 35,
  rating: 4.5,
  reviewCount: 1000,
  salesRank: 10000,
  dealDiscoveredAt: new Date(),
  dealAgeHours: 2,
};

const duplicate: DuplicateStatus = {
  postedWithinCooldown: false,
  alreadyProcessing: false,
  alreadyPostedSameDeal: false,
  commentPending: false,
  dailyLimitReached: false,
  spacingBlocked: false,
};

describe("qualification", () => {
  it("qualifies matching products", () => {
    const result = qualifyDeal(product, {
      duplicate,
      creatorCampaign: { asin: product.asin, campaignName: "Promo", commissionPercent: 12 },
      settings: {
        automationEnabled: true,
        maximumPostsPerDay: 3,
        minimumMinutesBetweenPosts: 60,
        defaultRepostCooldownDays: 45,
        defaultDealExpirationHours: 24,
        aiProvider: "template",
        postTone: "helpful",
        creatorConnectionsRequiredByDefault: true,
        dryRun: true,
      },
      rule: {
        rowNumber: 2,
        enabled: true,
        searchTerm: "ice maker",
        minimumDiscount: 30,
        maximumPrice: 120,
        minimumRating: 4.3,
        minimumReviews: 500,
      },
    });
    expect(result.qualified).toBe(true);
  });

  it("fails missing required data", () => {
    const result = qualifyDeal({ ...product, currentPrice: undefined }, {
      duplicate,
      settings: {
        automationEnabled: true,
        maximumPostsPerDay: 1,
        minimumMinutesBetweenPosts: 60,
        defaultRepostCooldownDays: 45,
        defaultDealExpirationHours: 24,
        aiProvider: "template",
        postTone: "helpful",
        creatorConnectionsRequiredByDefault: false,
        dryRun: true,
      },
      rule: { rowNumber: 2, enabled: true, searchTerm: "ice maker", maximumPrice: 120 },
    });
    expect(result.blockingReasons).toContain("MISSING_MAXIMUM_PRICE");
  });
});
