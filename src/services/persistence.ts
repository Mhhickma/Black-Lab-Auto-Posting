import type { SearchRule } from "../domain/config.js";
import type { ProductCandidate, QualificationResult } from "../domain/deals.js";
import type { CreatorCampaign } from "../domain/creatorConnections.js";
import type { GeneratedPost } from "../providers/contentProvider.js";
import type { DeeplinkResult } from "../providers/deeplinkProvider.js";
import type { PublishOutcome } from "./publisher.js";
import { createAmazonUrl, createAffiliateUrl } from "./affiliate.js";
import { prisma } from "../db/client.js";

export async function startAutomationRun() {
  return prisma.automationRun.create({ data: { status: "RUNNING" } });
}

export async function finishAutomationRun(
  id: number,
  summary: {
    rulesProcessed: number;
    dealsFound: number;
    dealsQualified: number;
    postsPublished: number;
    postsBlocked: number;
    errors: string[];
    status: string;
  },
) {
  return prisma.automationRun.update({
    where: { id },
    data: { ...summary, errors: JSON.stringify(summary.errors), completedAt: new Date() },
  });
}

export async function saveRuleSnapshot(rule: SearchRule) {
  return prisma.searchRuleSnapshot.create({
    data: { rowNumber: rule.rowNumber, ruleValues: JSON.stringify(rule) },
  });
}

export async function saveProduct(product: ProductCandidate, associateTag?: string) {
  return prisma.product.upsert({
    where: { asin: product.asin },
    create: {
      asin: product.asin,
      title: product.title,
      brand: product.brand,
      category: product.category,
      imageUrl: product.imageUrl,
      amazonUrl: createAmazonUrl(product.asin),
      affiliateUrl: createAffiliateUrl(product.asin, associateTag),
    },
    update: {
      title: product.title,
      brand: product.brand,
      category: product.category,
      imageUrl: product.imageUrl,
      affiliateUrl: createAffiliateUrl(product.asin, associateTag),
    },
  });
}

export async function saveDeal(product: ProductCandidate, rule: SearchRule, qualification: QualificationResult, campaign?: CreatorCampaign) {
  return prisma.deal.create({
    data: {
      asin: product.asin,
      searchTerm: rule.searchTerm,
      currentPrice: product.currentPrice,
      averagePrice: product.averagePrice,
      discountPercent: product.discountPercent,
      rating: product.rating,
      reviewCount: product.reviewCount,
      salesRank: product.salesRank,
      creatorCampaign: campaign?.campaignName,
      commissionPercent: campaign?.commissionPercent,
      discoveredAt: product.dealDiscoveredAt,
      expiresAt: rule.maximumDealAgeHours ? new Date(product.dealDiscoveredAt.getTime() + rule.maximumDealAgeHours * 60 * 60 * 1000) : undefined,
      qualificationStatus: qualification.qualified ? "QUALIFIED" : "BLOCKED",
      blockingReasons: JSON.stringify(qualification.blockingReasons),
      rawKeepaData: JSON.stringify(product.rawKeepaData ?? {}),
    },
  });
}

export async function saveDeeplink(asin: string, affiliateUrl: string, result: DeeplinkResult) {
  if (!result.url) return undefined;
  return prisma.deeplink.upsert({
    where: { deeplinkUrl: result.url },
    create: { asin, affiliateUrl, deeplinkUrl: result.url, provider: result.provider, validatedAt: new Date() },
    update: { affiliateUrl, provider: result.provider, validatedAt: new Date() },
  });
}

export async function saveGeneratedContent(asin: string, post: GeneratedPost) {
  return prisma.generatedContent.create({
    data: { asin, mainPost: post.mainPost, firstComment: post.firstComment, provider: post.provider, model: post.model },
  });
}

export async function saveFacebookOutcome(asin: string, pageId: string, post: GeneratedPost, price: number | undefined, outcome: PublishOutcome) {
  return prisma.facebookPost.create({
    data: {
      asin,
      pageId,
      facebookPostId: outcome.facebookPostId,
      facebookCommentId: outcome.facebookCommentId,
      mainPost: post.mainPost,
      firstComment: post.firstComment,
      postedPrice: price,
      postedAt: outcome.status === "PUBLISHED" ? new Date() : undefined,
      status: outcome.status,
      errorMessage: outcome.errors.join("; ") || undefined,
    },
  });
}
