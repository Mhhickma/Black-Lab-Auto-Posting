import { describe, expect, it } from "vitest";
import { normalizeKeepaProduct } from "../src/providers/keepaProvider.js";

describe("keepa normalization", () => {
  it("normalizes product candidates", () => {
    const product = normalizeKeepaProduct({ asin: "b0example1", title: "Ice Maker", currentPrice: "$79.99", reviewCount: "500" });
    expect(product?.asin).toBe("B0EXAMPLE1");
    expect(product?.currentPrice).toBe(79.99);
    expect(product?.reviewCount).toBe(500);
  });
});
