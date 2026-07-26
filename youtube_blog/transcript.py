"""Parse YouTube URLs and fetch video transcripts."""

import re
from urllib.parse import parse_qs, urlparse

from youtube_transcript_api import (
    NoTranscriptFound,
    TranscriptsDisabled,
    VideoUnavailable,
    YouTubeTranscriptApi,
)


class InvalidYouTubeURL(ValueError):
    """Raised when a video ID can't be extracted from the given input."""


class TranscriptUnavailable(RuntimeError):
    """Raised when a transcript can't be fetched for a valid video ID."""


_ID_PATTERN = re.compile(r"^[\w-]{11}$")


def get_video_id(url_or_id: str) -> str:
    """Extract an 11-character YouTube video ID from a URL or bare ID.

    Supports youtube.com/watch?v=, youtu.be/, /embed/, and /shorts/ links.
    """
    candidate = url_or_id.strip()
    if _ID_PATTERN.match(candidate):
        return candidate

    parsed = urlparse(candidate)
    host = parsed.netloc.lower().removeprefix("www.").removeprefix("m.")

    if host == "youtu.be":
        video_id = parsed.path.lstrip("/").split("/")[0]
    elif host in {"youtube.com", "youtube-nocookie.com"}:
        if parsed.path == "/watch":
            video_id = parse_qs(parsed.query).get("v", [""])[0]
        elif parsed.path.startswith(("/embed/", "/shorts/")):
            video_id = parsed.path.split("/")[2]
        else:
            video_id = ""
    else:
        video_id = ""

    if not _ID_PATTERN.match(video_id):
        raise InvalidYouTubeURL(f"Could not extract a video ID from: {url_or_id!r}")
    return video_id


def fetch_transcript(video_id: str) -> str:
    """Return the transcript text for a video ID as a single string."""
    try:
        segments = YouTubeTranscriptApi.get_transcript(video_id)
    except (TranscriptsDisabled, NoTranscriptFound, VideoUnavailable) as exc:
        raise TranscriptUnavailable(str(exc)) from exc
    return " ".join(segment["text"] for segment in segments)
