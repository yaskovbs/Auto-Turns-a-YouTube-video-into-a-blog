// Turn a video transcript into a blog post via the SkillBoss chat gateway
// (https://api.heybossai.com/v1/run), billed to this Worker's SkillBoss account.

const SYSTEM_PROMPT = `You are a skilled editor who rewrites raw video transcripts into
well-structured blog posts. Produce Markdown with a title (H1),
an introduction, section headings (H2) that organize the content by
topic, and a short conclusion. Remove filler words and spoken-style
repetition, but keep the original meaning and every concrete fact,
number, and example from the transcript.`;

export interface BlogGeneratorEnv {
  SKILLBOSS_API_KEY: string;
  CHAT_MODEL?: string;
}

export async function generateBlogPost(transcript: string, env: BlogGeneratorEnv): Promise<string> {
  if (!env.SKILLBOSS_API_KEY) {
    throw new Error("SKILLBOSS_API_KEY is not configured for this Worker.");
  }

  const model = env.CHAT_MODEL || "bedrock/claude-4-5-sonnet";
  const response = await fetch("https://api.heybossai.com/v1/run", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.SKILLBOSS_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      inputs: {
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Convert this video transcript into a blog post.\n\nTranscript:\n${transcript}`,
          },
        ],
      },
    }),
  });

  const data: any = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || data?.message || `SkillBoss request failed (${response.status}).`);
  }

  const text: string | undefined = data.choices?.[0]?.message?.content ?? data.content?.[0]?.text ?? data.message?.content;

  if (!text) {
    throw new Error("SkillBoss returned an unexpected response shape.");
  }
  return text;
}
