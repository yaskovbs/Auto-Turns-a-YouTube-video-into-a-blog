"""Turn a video transcript into a blog post using the Anthropic API."""

import anthropic

from . import config

_SYSTEM_PROMPT = (
    "You are a skilled editor who rewrites raw video transcripts into "
    "well-structured blog posts. Produce Markdown with a title (H1), "
    "an introduction, section headings (H2) that organize the content by "
    "topic, and a short conclusion. Remove filler words and spoken-style "
    "repetition, but keep the original meaning and every concrete fact, "
    "number, and example from the transcript."
)


def generate_blog_post(
    transcript: str, video_title: str | None = None, api_key: str | None = None
) -> str:
    """Call the Anthropic API to convert a transcript into a Markdown blog post.

    `api_key` (e.g. supplied by the user through the web form) takes priority
    over the server-side ANTHROPIC_API_KEY, if any.
    """
    key = api_key or config.ANTHROPIC_API_KEY
    if not key:
        raise RuntimeError("An Anthropic API key is required to generate a blog post.")

    client = anthropic.Anthropic(api_key=key)

    user_prompt = "Convert this video transcript into a blog post.\n\n"
    if video_title:
        user_prompt += f"Video title: {video_title}\n\n"
    user_prompt += f"Transcript:\n{transcript}"

    response = client.messages.create(
        model=config.ANTHROPIC_MODEL,
        max_tokens=4096,
        system=_SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_prompt}],
    )
    return "".join(
        block.text for block in response.content if block.type == "text"
    )
