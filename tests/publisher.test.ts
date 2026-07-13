import { describe, expect, it } from "vitest";
import { MockFacebookProvider } from "../src/providers/facebookProvider.js";
import { publishDeal } from "../src/services/publisher.js";

const base = {
  product: { asin: "B0EXAMPLE1", title: "Ice Maker", currentPrice: 79.99, discountPercent: 30, dealDiscoveredAt: new Date() },
  rule: { rowNumber: 2, enabled: true, searchTerm: "ice", maximumPrice: 120, minimumDiscount: 30 },
  mainPost: "Ice Maker dropped to $79.99 today.\n\nPrice may change at any time.\n\n#ad",
  firstComment: "Deal link: https://example.com/a",
  deeplinkUrl: "https://example.com/a",
  allowedDomains: ["example.com"],
};

describe("publisher", () => {
  it("does not publish in dry run", async () => {
    const outcome = await publishDeal({ ...base, dryRun: true }, new MockFacebookProvider());
    expect(outcome.status).toBe("DRY_RUN");
  });

  it("blocks missing deeplinks", async () => {
    const outcome = await publishDeal({ ...base, deeplinkUrl: undefined, dryRun: false }, new MockFacebookProvider());
    expect(outcome.status).toBe("BLOCKED");
    expect(outcome.errors).toContain("MISSING_DEEPLINK");
  });

  it("marks comment-only retry after post succeeds and comment fails", async () => {
    const outcome = await publishDeal({ ...base, dryRun: false }, new MockFacebookProvider(true));
    expect(outcome.status).toBe("COMMENT_PENDING");
    expect(outcome.facebookPostId).toBe("mock-post-id");
  });
});
