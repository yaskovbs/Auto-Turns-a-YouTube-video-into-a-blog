import pytest

from youtube_blog.transcript import InvalidYouTubeURL, get_video_id

VIDEO_ID = "dQw4w9WgXcQ"


@pytest.mark.parametrize(
    "url",
    [
        f"https://www.youtube.com/watch?v={VIDEO_ID}",
        f"https://youtube.com/watch?v={VIDEO_ID}&t=30s",
        f"https://youtu.be/{VIDEO_ID}",
        f"https://www.youtube.com/embed/{VIDEO_ID}",
        f"https://www.youtube.com/shorts/{VIDEO_ID}",
        f"https://m.youtube.com/watch?v={VIDEO_ID}",
        VIDEO_ID,
    ],
)
def test_get_video_id_accepts_known_formats(url):
    assert get_video_id(url) == VIDEO_ID


@pytest.mark.parametrize(
    "url",
    [
        "https://example.com/watch?v=dQw4w9WgXcQ",
        "not a url",
        "https://www.youtube.com/watch?v=too-short",
        "",
    ],
)
def test_get_video_id_rejects_invalid_input(url):
    with pytest.raises(InvalidYouTubeURL):
        get_video_id(url)
