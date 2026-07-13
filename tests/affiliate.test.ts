import { describe, expect, it } from "vitest";
import { createAffiliateUrl } from "../src/services/affiliate.js";

describe("affiliate URLs", () => {
  it("creates clean tagged Amazon URLs", () => {
    expect(createAffiliateUrl("b0example1", "my tag-20")).toBe("https://www.amazon.com/dp/B0EXAMPLE1?tag=my%20tag-20");
  });
});
