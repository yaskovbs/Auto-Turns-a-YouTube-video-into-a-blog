# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A YouTube-video-to-blog-post converter, implemented twice in this repo:

- **Root (`app.py`, `youtube_blog/`)** — a Flask app. The user submits a URL and their own Anthropic API key; the app fetches the transcript and calls Anthropic directly to rewrite it into a Markdown post. Each visitor's key is used only for their request and never stored or logged.
- **`worker/`** — a Cloudflare Worker (TypeScript/Hono) port of the same flow, for deploying to Cloudflare. It has no visitor-supplied key: AI generation goes through the [SkillBoss](https://www.skillboss.co/) gateway (`api.heybossai.com`), billed to that deployment's own SkillBoss account. See `worker/README.md` for its structure and deploy steps — it's a separate Node/TypeScript project (own `package.json`, `wrangler.toml`), not something `pytest`/`pip` touch.

The two don't share code — the Worker can't run the Python packages the Flask app uses (`youtube_transcript_api`, `anthropic`), so `worker/src/transcript.ts` and `worker/src/blog_generator.ts` are from-scratch equivalents of `youtube_blog/transcript.py` and `youtube_blog/blog_generator.py`. Keep the two in sync by hand if you change one side's URL-parsing or prompt logic and the other should match.

## Commands

```bash
# setup
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt   # includes requirements.txt + pytest
cp .env.example .env                  # then set ANTHROPIC_API_KEY

# run the app locally (http://127.0.0.1:5000)
python app.py

# run all tests
pytest

# run a single test file / test
pytest tests/test_transcript.py
pytest tests/test_transcript.py::test_get_video_id_accepts_known_formats
```

There is no separate lint/build step configured for the Flask app.

```bash
# worker/ — separate project, own toolchain
cd worker
npm install
npm run typecheck   # tsc --noEmit
npm run dev          # wrangler dev, local
npm run deploy        # wrangler deploy, needs `wrangler secret put SKILLBOSS_API_KEY` first
```

## Architecture

Request flow: `app.py` (Flask routes) → `youtube_blog/transcript.py` (URL → video ID → transcript text) → `youtube_blog/blog_generator.py` (transcript → Markdown via Anthropic) → `templates/result.html`.

- **`youtube_blog/transcript.py`** — `get_video_id()` normalizes the various YouTube URL shapes (`watch?v=`, `youtu.be/`, `/embed/`, `/shorts/`, or a bare 11-char ID) into a video ID, raising `InvalidYouTubeURL` on anything else. `fetch_transcript()` wraps `youtube_transcript_api` and converts its exceptions into `TranscriptUnavailable`. Neither of these needs an API key.
- **`youtube_blog/blog_generator.py`** — `generate_blog_post()` is the only place that talks to Anthropic. It builds a fixed system prompt (rewrite transcript → titled Markdown post with headings) and returns the concatenated text blocks from the response. Its `api_key` parameter (the form-submitted, per-visitor key) always takes priority over the server-side `config.ANTHROPIC_API_KEY` fallback; raises a plain `RuntimeError` if neither is available.
- **`youtube_blog/config.py`** — the only place environment variables are read (`ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `FLASK_SECRET_KEY`). Other modules import from here rather than calling `os.environ` directly.
- **`app.py`** — two routes: `GET /` renders the form, `POST /generate` runs the transcript → blog-post pipeline and either re-renders the form with an `error` message or renders `result.html` with the generated post. All of `InvalidYouTubeURL`, `TranscriptUnavailable`, and `RuntimeError` (missing API key) are caught at this layer and surfaced as user-facing errors — lower layers don't render anything themselves.

`worker/` mirrors that same three-layer split in TypeScript: `src/transcript.ts` (URL → video ID → transcript, via `fetch`-based scraping instead of `youtube_transcript_api`), `src/blog_generator.ts` (transcript → Markdown via SkillBoss's `/v1/run` chat endpoint instead of the Anthropic SDK), `src/templates.ts` (HTML rendering, with `escapeHtml()` since there's no Jinja auto-escaping here), and `src/index.ts` (the Hono routes, same `GET /` / `POST /generate` shape, catching both `InvalidYouTubeURLError`/`TranscriptUnavailableError` and generic errors from a missing/failed `SKILLBOSS_API_KEY`).

## Conventions

- Config values are read once in `youtube_blog/config.py` and imported elsewhere; don't call `os.environ` from other modules.
- Anthropic API calls are isolated to `blog_generator.py`. Tests mock `anthropic.Anthropic` at that boundary (see `tests/test_blog_generator.py`) rather than mocking HTTP.
- `youtube-transcript-api` needs no credentials; blog generation needs an Anthropic key, which visitors supply per-request via the form (`api_key` field) — never persist, log, or echo that value back.
- `config.ANTHROPIC_API_KEY` exists only as an optional server-side fallback for when a visitor's own key is absent; the per-request key always wins.
- `worker/.env` holds `SKILLBOSS_API_KEY` for local dev / the SkillBoss publish script and must never be committed (already in `.gitignore`); a live deployment has no per-visitor key, so every request against it spends that one account's SkillBoss credits — anyone deploying it publicly should add auth/rate-limiting.
