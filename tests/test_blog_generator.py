import pytest

from youtube_blog import blog_generator, config


class _FakeTextBlock:
    def __init__(self, text):
        self.type = "text"
        self.text = text


class _FakeResponse:
    def __init__(self, text):
        self.content = [_FakeTextBlock(text)]


class _FakeMessages:
    def __init__(self, text):
        self._text = text
        self.last_kwargs = None

    def create(self, **kwargs):
        self.last_kwargs = kwargs
        return _FakeResponse(self._text)


class _FakeClient:
    def __init__(self, text, **_kwargs):
        self.messages = _FakeMessages(text)


def test_generate_blog_post_requires_api_key(monkeypatch):
    monkeypatch.setattr(config, "ANTHROPIC_API_KEY", "")
    with pytest.raises(RuntimeError):
        blog_generator.generate_blog_post("some transcript")


def test_generate_blog_post_returns_model_text(monkeypatch):
    monkeypatch.setattr(config, "ANTHROPIC_API_KEY", "test-key")
    fake_client = _FakeClient("# My Blog Post\n\nBody text.")
    monkeypatch.setattr(
        blog_generator.anthropic, "Anthropic", lambda **_kwargs: fake_client
    )

    result = blog_generator.generate_blog_post("transcript text", video_title="Title")

    assert result == "# My Blog Post\n\nBody text."
    assert "transcript text" in fake_client.messages.last_kwargs["messages"][0]["content"]


def test_generate_blog_post_prefers_request_api_key(monkeypatch):
    monkeypatch.setattr(config, "ANTHROPIC_API_KEY", "server-side-key")
    seen_keys = []
    fake_client = _FakeClient("post body")
    monkeypatch.setattr(
        blog_generator.anthropic,
        "Anthropic",
        lambda **kwargs: seen_keys.append(kwargs["api_key"]) or fake_client,
    )

    blog_generator.generate_blog_post("transcript text", api_key="user-supplied-key")

    assert seen_keys == ["user-supplied-key"]
