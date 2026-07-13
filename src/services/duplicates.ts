import type { DuplicateStatus } from "../domain/deals.js";

export interface PostingHistory {
  lastPostedAt?: Date;
  processing: boolean;
  postedSameDeal: boolean;
  commentPending: boolean;
  postsToday: number;
  lastAnyPostAt?: Date;
}

export function evaluateDuplicateStatus(
  history: PostingHistory,
  now: Date,
  cooldownDays: number,
  maxPostsPerDay: number,
  minMinutesBetweenPosts: number,
): DuplicateStatus {
  return {
    postedWithinCooldown: Boolean(history.lastPostedAt && daysBetween(history.lastPostedAt, now) < cooldownDays),
    alreadyProcessing: history.processing,
    alreadyPostedSameDeal: history.postedSameDeal,
    commentPending: history.commentPending,
    dailyLimitReached: history.postsToday >= maxPostsPerDay,
    spacingBlocked: Boolean(history.lastAnyPostAt && minutesBetween(history.lastAnyPostAt, now) < minMinutesBetweenPosts),
  };
}

function daysBetween(start: Date, end: Date): number {
  return (end.getTime() - start.getTime()) / 86_400_000;
}

function minutesBetween(start: Date, end: Date): number {
  return (end.getTime() - start.getTime()) / 60_000;
}
