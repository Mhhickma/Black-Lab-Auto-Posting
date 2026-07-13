import path from "node:path";
import { ensureDatabaseSchema } from "../db/init.js";
import type { AutomationSettings } from "../domain/config.js";
import type { ProductCandidate } from "../domain/deals.js";
import { MockContentProvider } from "../providers/contentProvider.js";
import { ManualLookupDeeplinkProvider } from "../providers/deeplinkProvider.js";
import { MockFacebookProvider } from "../providers/facebookProvider.js";
import { MockKeepaProvider } from "../providers/keepaProvider.js";
import { createAffiliateUrl } from "./affiliate.js";
import { parseCreatorConnections, selectBestCampaign } from "./creatorConnections.js";
import { evaluateDuplicateStatus } from "./duplicates.js";
import {
  finishAutomationRun,
  saveDeal,
  saveDeeplink,
  saveFacebookOutcome,
  saveGeneratedContent,
  saveProduct,
  saveRuleSnapshot,
  startAutomationRun,
} from "./persistence.js";
import { publishDeal } from "./publisher.js";
import { qualifyDeal } from "./qualification.js";
import { parseSearchRules, parseSettings } from "./sheetConfig.js";
import { readCsvRows } from "../utils/csv.js";
import { logger } from "../utils/logger.js";

export interface ScanSummary {
  rulesProcessed: number;
  dealsFound: number;
  dealsQualified: number;
  postsPublished: number;
  postsBlocked: number;
  errors: string[];
  status: string;
}

export async function runSampleScan(cwd = process.cwd()): Promise<ScanSummary> {
  await ensureDatabaseSchema();
  const run = await startAutomationRun();
  const errors: string[] = [];
  const summary: ScanSummary = {
    rulesProcessed: 0,
    dealsFound: 0,
    dealsQualified: 0,
    postsPublished: 0,
    postsBlocked: 0,
    errors,
    status: "COMPLETED",
  };

  try {
    const samples = path.join(cwd, "samples");
    const [ruleRows, settingRows, campaignRows, deeplinkRows] = await Promise.all([
      readCsvRows(path.join(samples, "search-rules.csv")),
      readCsvRows(path.join(samples, "settings.csv")),
      readCsvRows(path.join(samples, "creator-connections.csv")),
      readCsvRows(path.join(samples, "deeplinks.csv")),
    ]);

    const settingsResult = parseSettings(settingRows);
    const settings = settingsResult.value ?? defaultSettings();
    errors.push(...settingsResult.errors);
    const rulesResult = parseSearchRules(ruleRows);
    const campaigns = parseCreatorConnections(campaignRows).values;
    errors.push(...rulesResult.errors);
    summary.rulesProcessed = rulesResult.values.length;

    const keepa = new MockKeepaProvider(mockProducts());
    const content = new MockContentProvider();
    const facebook = new MockFacebookProvider();
    const deeplinks = new ManualLookupDeeplinkProvider(
      deeplinkRows.map((row) => ({
        asin: String(row["ASIN"] ?? "").trim().toUpperCase(),
        affiliateUrl: String(row["Affiliate URL"] ?? ""),
        deeplinkUrl: String(row["Deeplink URL"] ?? ""),
      })),
    );

    for (const rule of rulesResult.values) {
      await saveRuleSnapshot(rule);
      const products = await keepa.findDeals(rule);
      summary.dealsFound += products.length;
      for (const product of products) {
        const campaign = selectBestCampaign(campaigns.filter((item) => item.asin === product.asin));
        const duplicate = evaluateDuplicateStatus(
          { processing: false, postedSameDeal: false, commentPending: false, postsToday: summary.postsPublished },
          new Date(),
          rule.repostCooldownDays ?? settings.defaultRepostCooldownDays,
          rule.maxPostsPerDay ?? settings.maximumPostsPerDay,
          settings.minimumMinutesBetweenPosts,
        );
        const qualification = qualifyDeal(product, { rule, settings, creatorCampaign: campaign, duplicate });
        await saveProduct(product, settings.amazonAssociateTag);
        await saveDeal(product, rule, qualification, campaign);
        if (!qualification.qualified) {
          summary.postsBlocked += 1;
          logger.info({ asin: product.asin, blockingReasons: qualification.blockingReasons }, "Deal blocked");
          continue;
        }

        summary.dealsQualified += 1;
        const affiliateUrl = createAffiliateUrl(product.asin, settings.amazonAssociateTag);
        const deeplink = await deeplinks.createDeeplink(affiliateUrl);
        await saveDeeplink(product.asin, affiliateUrl, deeplink);
        const generated = await content.generate(product, deeplink.url ?? "");
        await saveGeneratedContent(product.asin, generated);
        const outcome = await publishDeal(
          {
            product,
            rule,
            mainPost: generated.mainPost,
            firstComment: generated.firstComment,
            deeplinkUrl: deeplink.url,
            dryRun: settings.dryRun,
            allowedDomains: ["example-deeplink.com", "example.com"],
          },
          facebook,
        );
        await saveFacebookOutcome(product.asin, settings.facebookPageId ?? "DRY_RUN_PAGE", generated, product.currentPrice, outcome);
        if (outcome.status === "PUBLISHED" || outcome.status === "DRY_RUN") summary.postsPublished += 1;
        else summary.postsBlocked += 1;
      }
    }
  } catch (error) {
    summary.status = "FAILED";
    errors.push(error instanceof Error ? error.message : String(error));
  } finally {
    await finishAutomationRun(run.id, summary);
  }

  return summary;
}

function defaultSettings(): AutomationSettings {
  return {
    automationEnabled: true,
    maximumPostsPerDay: 1,
    minimumMinutesBetweenPosts: 60,
    defaultRepostCooldownDays: 45,
    defaultDealExpirationHours: 24,
    aiProvider: "template",
    postTone: "helpful",
    creatorConnectionsRequiredByDefault: true,
    dryRun: true,
  };
}

function mockProducts(): ProductCandidate[] {
  return [
    {
      asin: "B0EXAMPLE1",
      title: "Countertop Ice Maker",
      brand: "Example Brand",
      category: "Kitchen",
      imageUrl: "https://example.com/ice-maker.jpg",
      currentPrice: 79.99,
      averagePrice: 129.99,
      historicalLow: 74.99,
      discountPercent: 38,
      rating: 4.5,
      reviewCount: 1200,
      salesRank: 12000,
      dealDiscoveredAt: new Date(),
      dealAgeHours: 2,
      rawKeepaData: { source: "mock" },
    },
  ];
}
