import type { ProductCandidate } from "../domain/deals.js";
import type { SearchRule } from "../domain/config.js";
import { normalizeAsin, parseNumber } from "../utils/parsers.js";

export interface KeepaProvider {
  findDeals(rule: SearchRule): Promise<ProductCandidate[]>;
  getProduct(asin: string): Promise<ProductCandidate | undefined>;
}

export class MockKeepaProvider implements KeepaProvider {
  constructor(private readonly products: ProductCandidate[]) {}

  async findDeals(rule: SearchRule): Promise<ProductCandidate[]> {
    return this.products.filter((product) => product.title.toLowerCase().includes(rule.searchTerm.toLowerCase()));
  }

  async getProduct(asin: string): Promise<ProductCandidate | undefined> {
    return this.products.find((product) => product.asin === asin);
  }
}

export function normalizeKeepaProduct(raw: Record<string, unknown>): ProductCandidate | undefined {
  const asin = normalizeAsin(raw.asin);
  const title = String(raw.title ?? "").trim();
  if (!asin || !title) return undefined;

  return {
    asin,
    title,
    brand: optionalText(raw.brand),
    category: optionalText(raw.category),
    imageUrl: optionalText(raw.imageUrl),
    currentPrice: parseNumber(raw.currentPrice),
    averagePrice: parseNumber(raw.averagePrice),
    historicalLow: parseNumber(raw.historicalLow),
    discountPercent: parseNumber(raw.discountPercent),
    rating: parseNumber(raw.rating),
    reviewCount: intOrUndefined(raw.reviewCount),
    salesRank: intOrUndefined(raw.salesRank),
    dealDiscoveredAt: raw.dealDiscoveredAt instanceof Date ? raw.dealDiscoveredAt : new Date(String(raw.dealDiscoveredAt ?? Date.now())),
    dealAgeHours: parseNumber(raw.dealAgeHours),
    rawKeepaData: raw,
  };
}

function intOrUndefined(value: unknown): number | undefined {
  const parsed = parseNumber(value);
  return parsed === undefined ? undefined : Math.trunc(parsed);
}

function optionalText(value: unknown): string | undefined {
  const text = String(value ?? "").trim();
  return text || undefined;
}
