import type { SearchRule } from "../domain/config.js";
import type { ProductCandidate } from "../domain/deals.js";
import type { FacebookProvider } from "../providers/facebookProvider.js";
import { validateGeneratedContent } from "./contentValidation.js";
import { verifyCurrentDeal } from "./priceRecheck.js";

export type PublishStatus = "DRY_RUN" | "PUBLISHED" | "COMMENT_PENDING" | "BLOCKED" | "FAILED";

export interface PublishInput {
  product: ProductCandidate;
  rule: SearchRule;
  mainPost: string;
  firstComment: string;
  deeplinkUrl?: string;
  dryRun: boolean;
  allowedDomains?: string[];
}

export interface PublishOutcome {
  status: PublishStatus;
  facebookPostId?: string;
  facebookCommentId?: string;
  errors: string[];
}

export async function publishDeal(input: PublishInput, facebook: FacebookProvider): Promise<PublishOutcome> {
  const errors = [
    ...verifyCurrentDeal(input.product, input.rule),
    ...(input.deeplinkUrl ? [] : ["MISSING_DEEPLINK"]),
    ...validateGeneratedContent(input.mainPost, input.firstComment, input.allowedDomains).errors,
  ];
  if (errors.length > 0) return { status: "BLOCKED", errors };
  if (input.dryRun) return { status: "DRY_RUN", errors: [] };

  try {
    const post = await facebook.publishPagePost(input.mainPost, input.product.imageUrl);
    try {
      const comment = await facebook.publishFirstComment(post.postId, input.firstComment);
      return { status: "PUBLISHED", facebookPostId: post.postId, facebookCommentId: comment.commentId, errors: [] };
    } catch (error) {
      return { status: "COMMENT_PENDING", facebookPostId: post.postId, errors: [errorMessage(error)] };
    }
  } catch (error) {
    return { status: "FAILED", errors: [errorMessage(error)] };
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
