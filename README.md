# Auto-Turns-a-YouTube-video-into-a-blog

A small Flask app: paste a YouTube URL, get back a Markdown blog post draft generated from the video's transcript.

## How it works

1. You submit a YouTube URL.
2. The app extracts the video ID and fetches its transcript via [`youtube-transcript-api`](https://pypi.org/project/youtube-transcript-api/) (no API key needed for this step).
3. The transcript is sent to the Anthropic API (Claude), which rewrites it into a structured Markdown blog post.
4. The generated post is rendered back to you.

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env  # then fill in ANTHROPIC_API_KEY
```

## Run

```bash
source .env  # or use python-dotenv / export the vars another way
python app.py
```

Then open http://127.0.0.1:5000.

## Test

```bash
pytest
```

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | Required. Anthropic API key used to generate blog posts. | *(none)* |
| `ANTHROPIC_MODEL` | Claude model used for generation. | `claude-sonnet-4-5-20250929` |
| `FLASK_SECRET_KEY` | Flask session secret. | `dev` |
