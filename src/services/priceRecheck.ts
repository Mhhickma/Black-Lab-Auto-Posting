import type { SearchRule } from "../domain/config.js";
import type { ProductCandidate } from "../domain/deals.js";

export function verifyCurrentDeal(product: ProductCandidate, rule: SearchRule): string[] {
  const errors: string[] = [];
  if (product.currentPrice === undefined) errors.push("MISSING_CURRENT_PRICE");
  if (rule.maximumPrice !== undefined && product.currentPrice !== undefined && product.currentPrice > rule.maximumPrice) errors.push("PRICE_TOO_HIGH");
  if (rule.minimumDiscount !== undefined && product.discountPercent === undefined) errors.push("MISSING_DISCOUNT");
  if (rule.minimumDiscount !== undefined && product.discountPercent !== undefined && product.discountPercent < rule.minimumDiscount) errors.push("DISCOUNT_TOO_LOW");
  if (rule.maximumDealAgeHours !== undefined && product.dealAgeHours === undefined) errors.push("MISSING_DEAL_AGE");
  if (rule.maximumDealAgeHours !== undefined && product.dealAgeHours !== undefined && product.dealAgeHours > rule.maximumDealAgeHours) errors.push("DEAL_TOO_OLD");
  return errors;
}
