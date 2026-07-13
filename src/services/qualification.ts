import type { ProductCandidate, QualificationContext, QualificationResult } from "../domain/deals.js";

export function qualifyDeal(product: ProductCandidate, context: QualificationContext): QualificationResult {
  const blockingReasons: string[] = [];
  const warnings: string[] = [];
  const reasons: string[] = [];
  const { rule, settings, duplicate } = context;

  if (!settings.automationEnabled) blockingReasons.push("AUTOMATION_DISABLED");
  if (!product.title.toLowerCase().includes(rule.searchTerm.toLowerCase())) blockingReasons.push("SEARCH_TERM_MISMATCH");
  requireMin(product.discountPercent, rule.minimumDiscount, "MINIMUM_DISCOUNT", blockingReasons);
  requireMax(product.currentPrice, rule.maximumPrice, "MAXIMUM_PRICE", blockingReasons);
  requireMin(product.rating, rule.minimumRating, "MINIMUM_RATING", blockingReasons);
  requireMin(product.reviewCount, rule.minimumReviews, "MINIMUM_REVIEWS", blockingReasons);
  requireMin(product.salesRank, rule.minimumSalesRank, "MINIMUM_SALES_RANK", blockingReasons);
  requireMax(product.salesRank, rule.maximumSalesRank, "MAXIMUM_SALES_RANK", blockingReasons);
  requireMax(product.dealAgeHours, rule.maximumDealAgeHours, "MAXIMUM_DEAL_AGE", blockingReasons);

  if (rule.categoryInclude && !product.category?.toLowerCase().includes(rule.categoryInclude.toLowerCase())) {
    blockingReasons.push("CATEGORY_NOT_INCLUDED");
  }
  if (rule.categoryExclude && product.category?.toLowerCase().includes(rule.categoryExclude.toLowerCase())) {
    blockingReasons.push("CATEGORY_EXCLUDED");
  }

  const creatorRequired = rule.creatorConnectionsRequired ?? settings.creatorConnectionsRequiredByDefault;
  if (creatorRequired && !context.creatorCampaign) blockingReasons.push("CREATOR_CONNECTION_REQUIRED");
  const minCommission = rule.minimumCommission ?? settings.minimumCommissionByDefault;
  requireMin(context.creatorCampaign?.commissionPercent, minCommission, "MINIMUM_COMMISSION", blockingReasons);

  if (duplicate.postedWithinCooldown) blockingReasons.push("DUPLICATE_COOLDOWN");
  if (duplicate.alreadyProcessing) blockingReasons.push("ALREADY_PROCESSING");
  if (duplicate.alreadyPostedSameDeal) blockingReasons.push("ALREADY_POSTED_SAME_DEAL");
  if (duplicate.commentPending) blockingReasons.push("COMMENT_PENDING");
  if (duplicate.dailyLimitReached) blockingReasons.push("DAILY_LIMIT_REACHED");
  if (duplicate.spacingBlocked) blockingReasons.push("MINIMUM_SPACING_NOT_MET");

  if (!product.imageUrl) warnings.push("MISSING_IMAGE");
  if (blockingReasons.length === 0) reasons.push("QUALIFIED");

  return { qualified: blockingReasons.length === 0, reasons, blockingReasons, warnings };
}

function requireMin(value: number | undefined, minimum: number | undefined, code: string, errors: string[]): void {
  if (minimum === undefined) return;
  if (value === undefined) errors.push(`MISSING_${code}`);
  else if (value < minimum) errors.push(code);
}

function requireMax(value: number | undefined, maximum: number | undefined, code: string, errors: string[]): void {
  if (maximum === undefined) return;
  if (value === undefined) errors.push(`MISSING_${code}`);
  else if (value > maximum) errors.push(code);
}
