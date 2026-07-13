import { describe, expect, it } from "vitest";
import { verifyCurrentDeal } from "../src/services/priceRecheck.js";

describe("price recheck", () => {
  it("blocks price increases and weak discounts", () => {
    const errors = verifyCurrentDeal(
      { asin: "B0EXAMPLE1", title: "Ice Maker", currentPrice: 130, discountPercent: 20, dealDiscoveredAt: new Date() },
      { rowNumber: 2, enabled: true, searchTerm: "ice", maximumPrice: 120, minimumDiscount: 30 },
    );
    expect(errors).toContain("PRICE_TOO_HIGH");
    expect(errors).toContain("DISCOUNT_TOO_LOW");
  });
});
