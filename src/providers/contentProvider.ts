import type { ProductCandidate } from "../domain/deals.js";

export interface GeneratedPost {
  mainPost: string;
  firstComment: string;
  provider: string;
  model?: string;
}

export interface ContentProvider {
  generate(product: ProductCandidate, deeplinkUrl: string): Promise<GeneratedPost>;
}

export class TemplateContentProvider implements ContentProvider {
  async generate(product: ProductCandidate, deeplinkUrl: string): Promise<GeneratedPost> {
    const price = product.currentPrice === undefined ? "" : ` dropped to $${product.currentPrice.toFixed(2)} today`;
    const discount = product.discountPercent === undefined ? "" : ` (${Math.round(product.discountPercent)}% off)`;
    return {
      provider: "template",
      mainPost: `${product.title}${price}${discount}.\n\nCould be useful around the house, garage, patio, or as a practical gift.\n\nPrice may change at any time.\n\n#ad`,
      firstComment: `Deal link: ${deeplinkUrl}`,
    };
  }
}

export class MockContentProvider extends TemplateContentProvider {}
