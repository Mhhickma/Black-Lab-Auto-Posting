import { describe, expect, it } from "vitest";
import { buildSetupStatus, buildStatusHtml } from "../src/services/statusReport.js";

describe("status report", () => {
  it("shows dry run as ready by default", () => {
    const setup = buildSetupStatus({ DRY_RUN: "true", DEEPLINK_PROVIDER: "manual" });
    expect(setup.find((item) => item.name === "Dry Run")?.ready).toBe(true);
  });

  it("escapes generated HTML content", () => {
    const html = buildStatusHtml({
      generatedAt: new Date("2026-07-13T12:00:00Z"),
      latestRun: null,
      recentRuns: [],
      recentPosts: [
        {
          id: 1,
          asin: "<bad>",
          pageId: "page",
          facebookPostId: null,
          facebookCommentId: null,
          mainPost: "",
          firstComment: "",
          postedPrice: null,
          postedAt: null,
          status: "BLOCKED",
          errorMessage: "<script>",
          retryCount: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      setup: [],
    });
    expect(html).toContain("&lt;bad&gt;");
    expect(html).not.toContain("<script>");
  });
});
