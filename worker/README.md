# YouTube-to-blog — Cloudflare Worker

Same idea as the root Flask app, ported to run natively on Cloudflare Workers: paste a YouTube URL, get back a Markdown blog post draft.

## How this differs from the Flask app

- No visitor-supplied API key. AI generation is billed to **this deployment's own** [SkillBoss](https://www.skillboss.co/) account/credits via `https://api.heybossai.com/v1/run`, not called against Anthropic directly.
- Because every visitor's request spends your SkillBoss credits, put this behind auth, a paywall, or rate limiting before sharing the URL publicly — nothing here stops anonymous overuse.
- Transcript fetching doesn't use `youtube-transcript-api` (a Python package); `src/transcript.ts` re-implements the same approach — scrape the video page for its caption track list, then fetch and parse the transcript XML — using `fetch`, since Workers can't run arbitrary Python packages.

## Structure

- `src/transcript.ts` — `getVideoId()` / `fetchTranscript()`, no credentials required.
- `src/blog_generator.ts` — the only file that calls SkillBoss; needs `SKILLBOSS_API_KEY`.
- `src/templates.ts` — inline HTML rendering (form + result), with `escapeHtml()` for anything user-supplied or model-generated.
- `src/index.ts` — Hono app: `GET /` renders the form, `POST /generate` runs the pipeline.

## Local development

```bash
cd worker
npm install
wrangler secret put SKILLBOSS_API_KEY   # or put it in .env for skillboss's publish script, see below
npm run dev
npm run typecheck
```

## Deploy

Two ways to deploy, pick one:

**A. Standard Wrangler** (your own Cloudflare account):
```bash
wrangler secret put SKILLBOSS_API_KEY
npm run deploy
```

**B. Via the SkillBoss CLI** (uploads source to SkillBoss's build service, which deploys the Worker for you):
```bash
cp .env.example .env   # fill in SKILLBOSS_API_KEY — this file is uploaded by the publish step, not committed to git
node ../skillboss/scripts/serve-build.js publish-worker . --name youtube-to-blog
```

## Configuration

| Variable | Where | Purpose | Default |
|---|---|---|---|
| `SKILLBOSS_API_KEY` | secret | Auth for `api.heybossai.com`. | *(required)* |
| `CHAT_MODEL` | `wrangler.toml` var | SkillBoss chat model used to rewrite the transcript. | `bedrock/claude-4-5-sonnet` |
