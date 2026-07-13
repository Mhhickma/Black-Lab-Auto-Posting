import { normalizeAsin } from "../utils/parsers.js";

export function createAmazonUrl(asinValue: string): string {
  const asin = normalizeAsin(asinValue);
  if (!asin) throw new Error("Invalid ASIN");
  return `https://www.amazon.com/dp/${asin}`;
}

export function createAffiliateUrl(asinValue: string, associateTag?: string): string {
  const base = createAmazonUrl(asinValue);
  return associateTag ? `${base}?tag=${encodeURIComponent(associateTag)}` : base;
}
