# BL Auto Posting

Automation for finding Amazon deals from Google Sheet rules, qualifying them, creating affiliate/deeplink URLs, generating Facebook post copy, and publishing to a Facebook Page.

Current scaffold includes TypeScript, Prisma SQLite schema, Google Sheet parsing, Creator Connections parsing, Keepa normalization, deal qualification, duplicate checks, affiliate URL generation, deeplink enforcement, template post generation, Meta posting abstraction, dry-run publishing, tests, and GitHub Actions scheduling.

## Commands

```bash
npm install
npm run dev
npm run scan
npm run test
npm run lint
npm run build
```

## Safety Rules

- No dashboard or manual approval queue.
- No Publer.
- No Amazon webpage scraping.
- No valid deeplink means no Facebook post.
- The first comment is never attempted before the main post succeeds.
- Dry run defaults to enabled.

## Google Sheet Setup

Create tabs named `Search Rules`, `Settings`, optionally `Creator Connections` and `Deeplinks`. Share the sheet with `GOOGLE_SERVICE_ACCOUNT_EMAIL`.

Required `Search Rules` headers:

```text
Enabled, Search Term, Minimum Discount, Maximum Price, Minimum Rating, Minimum Reviews, Creator Connections Required, Minimum Commission, Repost Cooldown Days, Max Posts Per Day, Category Include, Category Exclude, Minimum Sales Rank, Maximum Sales Rank, Maximum Deal Age Hours
```

Required `Settings` format is two columns: `Key`, `Value`.

## Environment

Copy `.env.example` to `.env` and fill in Google, Keepa, Amazon Associates, Meta, OpenAI, and deeplink settings. Keep secrets in environment variables or GitHub secrets, never in the sheet or source code.

## Dry Run

`DRY_RUN=true` is the default. In dry run, the app can discover, qualify, generate links/content, and validate publish payloads without posting to Facebook.

## Production

SQLite is fine for local development. Use hosted PostgreSQL or another durable database for reliable scheduled production runs.

Configure GitHub Actions with repository secrets, then set `DRY_RUN=false` only after Keepa, deeplink lookup, Meta Page permissions, and Facebook Page access token are verified.

## Known Limitations

- Keepa live API querying is represented by an interface and normalization layer; live deal-query request wiring still needs API-specific implementation details.
- JoyLink API provider is intentionally a placeholder until official API documentation is available.
- OpenAI content provider is not yet wired; template and mock providers are available.
- Persistence helpers around the Prisma schema still need full scan orchestration.
