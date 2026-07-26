"""Flask entrypoint: paste a YouTube URL, get back a blog post draft."""

from flask import Flask, render_template, request

from youtube_blog import config
from youtube_blog.blog_generator import generate_blog_post
from youtube_blog.transcript import (
    InvalidYouTubeURL,
    TranscriptUnavailable,
    fetch_transcript,
    get_video_id,
)

app = Flask(__name__)
app.secret_key = config.FLASK_SECRET_KEY


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/generate")
def generate():
    url = request.form.get("youtube_url", "")
    api_key = request.form.get("api_key", "")
    try:
        video_id = get_video_id(url)
        transcript = fetch_transcript(video_id)
        blog_post = generate_blog_post(transcript, api_key=api_key)
    except (InvalidYouTubeURL, TranscriptUnavailable, RuntimeError) as exc:
        return render_template("index.html", error=str(exc), youtube_url=url)

    return render_template(
        "result.html", blog_post=blog_post, video_id=video_id, youtube_url=url
    )


if __name__ == "__main__":
    app.run(debug=True)
