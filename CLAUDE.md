# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Flask app that converts a YouTube video into a Markdown blog post draft: the user submits a URL, the app fetches the video's transcript, and an Anthropic (Claude) call rewrites the transcript into a structured post.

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

There is no separate lint/build step configured in this repo yet.

## Architecture

Request flow: `app.py` (Flask routes) → `youtube_blog/transcript.py` (URL → video ID → transcript text) → `youtube_blog/blog_generator.py` (transcript → Markdown via Anthropic) → `templates/result.html`.

- **`youtube_blog/transcript.py`** — `get_video_id()` normalizes the various YouTube URL shapes (`watch?v=`, `youtu.be/`, `/embed/`, `/shorts/`, or a bare 11-char ID) into a video ID, raising `InvalidYouTubeURL` on anything else. `fetch_transcript()` wraps `youtube_transcript_api` and converts its exceptions into `TranscriptUnavailable`. Neither of these needs an API key.
- **`youtube_blog/blog_generator.py`** — `generate_blog_post()` is the only place that talks to Anthropic. It builds a fixed system prompt (rewrite transcript → titled Markdown post with headings) and returns the concatenated text blocks from the response. Raises a plain `RuntimeError` if `ANTHROPIC_API_KEY` isn't configured.
- **`youtube_blog/config.py`** — the only place environment variables are read (`ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `FLASK_SECRET_KEY`). Other modules import from here rather than calling `os.environ` directly.
- **`app.py`** — two routes: `GET /` renders the form, `POST /generate` runs the transcript → blog-post pipeline and either re-renders the form with an `error` message or renders `result.html` with the generated post. All of `InvalidYouTubeURL`, `TranscriptUnavailable`, and `RuntimeError` (missing API key) are caught at this layer and surfaced as user-facing errors — lower layers don't render anything themselves.

## Conventions

- Config values are read once in `youtube_blog/config.py` and imported elsewhere; don't call `os.environ` from other modules.
- Anthropic API calls are isolated to `blog_generator.py`. Tests mock `anthropic.Anthropic` at that boundary (see `tests/test_blog_generator.py`) rather than mocking HTTP.
- `youtube-transcript-api` needs no credentials; only blog generation requires `ANTHROPIC_API_KEY`.
