export interface ContentValidationResult {
  valid: boolean;
  errors: string[];
}

const urlPattern = /https?:\/\/\S+/i;

export function validateGeneratedContent(mainPost: string, firstComment: string, allowedDomains: string[] = []): ContentValidationResult {
  const errors: string[] = [];
  if (urlPattern.test(mainPost)) errors.push("MAIN_POST_CONTAINS_URL");
  const link = firstComment.match(urlPattern)?.[0];
  if (!firstComment.trim()) errors.push("FIRST_COMMENT_EMPTY");
  if (!link) errors.push("FIRST_COMMENT_MISSING_DEEPLINK");
  if (mainPost.length > 63206) errors.push("MAIN_POST_TOO_LONG");
  if (link && allowedDomains.length > 0 && !allowedDomains.includes(new URL(link).hostname)) errors.push("DEEPLINK_DOMAIN_NOT_ALLOWED");
  return { valid: errors.length === 0, errors };
}
