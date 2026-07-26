# YouTube-to-blog — Cloudflare Worker

Same idea as the root Flask app, ported to run natively on Cloudflare Workers: paste a YouTube URL and your Anthropic API key, get back a Markdown blog post draft.

## How this differs from the Flask app

- Same bring-your-own-key model: each visitor submits their own Anthropic API key through the form; it's used only for that request and never stored or logged. `ANTHROPIC_API_KEY` can optionally be set as a Worker secret as a fallback for visitors who submit the form without one.
- Transcript fetching doesn't use `youtube-transcript-api` (a Python package); `src/transcript.ts` re-implements the same approach — scrape the video page for its caption track list, then fetch and parse the transcript XML — using `fetch`, since Workers can't run arbitrary Python packages.
- Blog generation calls `https://api.anthropic.com/v1/messages` directly via `fetch` (no SDK needed — it's a plain HTTPS JSON API).

## Structure

- `src/transcript.ts` — `getVideoId()` / `fetchTranscript()`, no credentials required.
- `src/blog_generator.ts` — the only file that calls Anthropic.
- `src/templates.ts` — inline HTML rendering (form + result), with `escapeHtml()` for anything user-supplied or model-generated.
- `src/index.ts` — Hono app: `GET /` renders the form, `POST /generate` runs the pipeline.

## Local development

```bash
cd worker
npm install
cp .dev.vars.example .dev.vars   # optional: set ANTHROPIC_API_KEY as a local fallback
npm run dev
npm run typecheck
```

## Deploy

```bash
wrangler login                        # authenticate with your Cloudflare account
wrangler secret put ANTHROPIC_API_KEY # optional: server-side fallback key
npm run deploy
```

`npm run deploy` prints the live `*.workers.dev` URL.

## Configuration

| Variable | Where | Purpose | Default |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | secret (optional) | Fallback key, used only if a visitor submits the form without one. | *(none)* |
| `ANTHROPIC_MODEL` | `wrangler.toml` var | Claude model used to rewrite the transcript. | `claude-sonnet-4-5-20250929` |
