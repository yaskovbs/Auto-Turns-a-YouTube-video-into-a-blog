// Turn a video transcript into a blog post via the Anthropic API directly.

const SYSTEM_PROMPT = `You are a skilled editor who rewrites raw video transcripts into
well-structured blog posts. Produce Markdown with a title (H1),
an introduction, section headings (H2) that organize the content by
topic, and a short conclusion. Remove filler words and spoken-style
repetition, but keep the original meaning and every concrete fact,
number, and example from the transcript.`;

export interface BlogGeneratorEnv {
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_MODEL?: string;
}

interface AnthropicContentBlock {
  type: string;
  text?: string;
}

/**
 * `apiKey` (submitted by the visitor through the form) takes priority over
 * the Worker's own ANTHROPIC_API_KEY secret, if any.
 */
export async function generateBlogPost(transcript: string, env: BlogGeneratorEnv, apiKey?: string): Promise<string> {
  const key = apiKey || env.ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error("An Anthropic API key is required to generate a blog post.");
  }

  const model = env.ANTHROPIC_MODEL || "claude-sonnet-4-5-20250929";
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Convert this video transcript into a blog post.\n\nTranscript:\n${transcript}`,
        },
      ],
    }),
  });

  const data: any = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || `Anthropic request failed (${response.status}).`);
  }

  const text = (data.content as AnthropicContentBlock[] | undefined)
    ?.filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  if (!text) {
    throw new Error("Anthropic returned an unexpected response shape.");
  }
  return text;
}
