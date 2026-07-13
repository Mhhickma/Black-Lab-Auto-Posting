import type { AutomationRun, FacebookPost } from "@prisma/client";

export interface SetupStatus {
  name: string;
  ready: boolean;
  detail: string;
}

export interface StatusReportData {
  generatedAt: Date;
  latestRun: AutomationRun | null;
  recentRuns: AutomationRun[];
  recentPosts: FacebookPost[];
  setup: SetupStatus[];
}

export function buildSetupStatus(env: NodeJS.ProcessEnv): SetupStatus[] {
  return [
    setupItem("Google Sheet", Boolean(env.GOOGLE_SHEET_ID && env.GOOGLE_SERVICE_ACCOUNT_EMAIL && env.GOOGLE_PRIVATE_KEY), "Sheet ID and service account"),
    setupItem("Keepa", Boolean(env.KEEPA_API_KEY), "Keepa API key"),
    setupItem("Amazon Associates", Boolean(env.AMAZON_ASSOCIATE_TAG), "Associate tag"),
    setupItem("Meta Page", Boolean(env.META_PAGE_ID && env.META_PAGE_ACCESS_TOKEN), "Page ID and access token"),
    setupItem("Deeplinks", Boolean(env.DEEPLINK_ALLOWED_DOMAINS || env.DEEPLINK_PROVIDER === "manual"), "Manual lookup or allowed domains"),
    setupItem("Dry Run", env.DRY_RUN !== "false", env.DRY_RUN === "false" ? "Live posting enabled" : "Safe mode enabled"),
  ];
}

export function buildStatusHtml(data: StatusReportData): string {
  const latest = data.latestRun;
  const health = latest?.status === "COMPLETED" ? "Good" : latest ? latest.status : "No runs yet";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Black Lab Auto Posting Status</title>
  <style>
    :root { color-scheme: light; font-family: Arial, sans-serif; background: #f6f7f9; color: #1e252c; }
    body { margin: 0; padding: 32px; }
    main { max-width: 1120px; margin: 0 auto; }
    header { display: flex; justify-content: space-between; gap: 16px; align-items: end; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 30px; }
    h2 { margin: 0 0 12px; font-size: 18px; }
    .muted { color: #64707d; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 20px; }
    .panel { background: #fff; border: 1px solid #dfe4ea; border-radius: 8px; padding: 16px; box-shadow: 0 1px 2px rgba(20, 30, 40, .04); }
    .metric { font-size: 28px; font-weight: 700; margin-top: 6px; }
    .sections { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 10px 8px; border-bottom: 1px solid #edf0f3; text-align: left; vertical-align: top; }
    th { color: #53606d; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
    .ok { color: #0f7b3b; font-weight: 700; }
    .warn { color: #a15c00; font-weight: 700; }
    .bad { color: #b3261e; font-weight: 700; }
    @media (max-width: 850px) { body { padding: 18px; } header, .sections { display: block; } .grid { grid-template-columns: 1fr 1fr; } .panel { margin-bottom: 12px; } }
  </style>
</head>
<body>
  <main>
    <header>
      <div>
        <h1>Black Lab Auto Posting Status</h1>
        <div class="muted">Generated ${escapeHtml(data.generatedAt.toLocaleString())}</div>
      </div>
      <div class="${health === "Good" ? "ok" : "warn"}">${escapeHtml(health)}</div>
    </header>
    <section class="grid">
      ${metric("Rules", latest?.rulesProcessed)}
      ${metric("Deals Found", latest?.dealsFound)}
      ${metric("Qualified", latest?.dealsQualified)}
      ${metric("Blocked", latest?.postsBlocked)}
    </section>
    <section class="sections">
      <div class="panel">
        <h2>Setup Checklist</h2>
        <table><tbody>${data.setup.map((item) => `<tr><td class="${item.ready ? "ok" : "bad"}">${item.ready ? "Ready" : "Missing"}</td><td>${escapeHtml(item.name)}</td><td class="muted">${escapeHtml(item.detail)}</td></tr>`).join("")}</tbody></table>
      </div>
      <div class="panel">
        <h2>Recent Runs</h2>
        <table><thead><tr><th>Started</th><th>Status</th><th>Found</th><th>Posted</th><th>Blocked</th></tr></thead><tbody>${data.recentRuns.map(runRow).join("")}</tbody></table>
      </div>
      <div class="panel">
        <h2>Recent Facebook Outcomes</h2>
        <table><thead><tr><th>ASIN</th><th>Status</th><th>Price</th><th>Error</th></tr></thead><tbody>${data.recentPosts.map(postRow).join("") || `<tr><td colspan="4" class="muted">No post records yet.</td></tr>`}</tbody></table>
      </div>
      <div class="panel">
        <h2>Guardrails</h2>
        <table><tbody>
          <tr><td class="ok">Active</td><td>No valid deeplink means no post.</td></tr>
          <tr><td class="ok">Active</td><td>Main post cannot contain a URL.</td></tr>
          <tr><td class="ok">Active</td><td>First comment waits for main post success.</td></tr>
          <tr><td class="ok">Active</td><td>Dry run prevents publishing while testing.</td></tr>
        </tbody></table>
      </div>
    </section>
  </main>
</body>
</html>`;
}

function setupItem(name: string, ready: boolean, detail: string): SetupStatus {
  return { name, ready, detail };
}

function metric(label: string, value: number | undefined): string {
  return `<div class="panel"><div class="muted">${label}</div><div class="metric">${value ?? 0}</div></div>`;
}

function runRow(run: AutomationRun): string {
  return `<tr><td>${escapeHtml(run.startedAt.toLocaleString())}</td><td>${escapeHtml(run.status)}</td><td>${run.dealsFound}</td><td>${run.postsPublished}</td><td>${run.postsBlocked}</td></tr>`;
}

function postRow(post: FacebookPost): string {
  return `<tr><td>${escapeHtml(post.asin)}</td><td>${escapeHtml(post.status)}</td><td>${post.postedPrice ?? ""}</td><td class="muted">${escapeHtml(post.errorMessage ?? "")}</td></tr>`;
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
