import { describe, expect, it } from "vitest";
import { TemplateContentProvider } from "../src/providers/contentProvider.js";
import { validateGeneratedContent } from "../src/services/contentValidation.js";

describe("content generation validation", () => {
  it("generates valid template posts", async () => {
    const post = await new TemplateContentProvider().generate(
      { asin: "B0EXAMPLE1", title: "Ice Maker", currentPrice: 79.99, discountPercent: 30, dealDiscoveredAt: new Date() },
      "https://example.com/a",
    );
    expect(validateGeneratedContent(post.mainPost, post.firstComment, ["example.com"]).valid).toBe(true);
  });

  it("rejects URLs in main posts", () => {
    const result = validateGeneratedContent("Buy https://example.com/a", "Deal link: https://example.com/a");
    expect(result.errors).toContain("MAIN_POST_CONTAINS_URL");
  });
});
