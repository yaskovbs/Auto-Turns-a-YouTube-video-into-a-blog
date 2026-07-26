# Auto-Turns-a-YouTube-video-into-a-blog

Paste a YouTube URL, get back a Markdown blog post draft generated from the video's transcript.

This repo has two implementations of the same idea:

- **`/` (root)** — a Python/Flask app. Run it anywhere that runs Python.
- **`worker/`** — a Cloudflare Worker (TypeScript/Hono), for deploying to Cloudflare. See [`worker/README.md`](worker/README.md) for that one.

Both call the Anthropic API directly, and both use the same bring-your-own-key model: each visitor submits their own Anthropic API key through the form; it's used only for that request and never stored, logged, or persisted server-side.

The rest of this file covers the Flask app.

## How it works

1. You submit a YouTube URL and your own Anthropic API key.
2. The app extracts the video ID and fetches its transcript via [`youtube-transcript-api`](https://pypi.org/project/youtube-transcript-api/) (no API key needed for this step).
3. The transcript is sent to the Anthropic API (Claude) using the key you provided, which rewrites it into a structured Markdown blog post.
4. The generated post is rendered back to you.

Each visitor brings their own Anthropic API key through the form; it's used only for that request, never stored, logged, or persisted server-side.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env  # optional, see Configuration below
```

## Run

```bash
python app.py
```

Then open http://127.0.0.1:5000 and paste in a YouTube URL plus your Anthropic API key.

## Test

```bash
pytest
```

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | Optional fallback Anthropic API key, used only if a visitor submits the form without one. | *(none)* |
| `ANTHROPIC_MODEL` | Claude model used for generation. | `claude-sonnet-4-5-20250929` |
| `FLASK_SECRET_KEY` | Flask session secret. | `dev` |
