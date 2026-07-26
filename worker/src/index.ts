import { Hono } from "hono";
import { generateBlogPost } from "./blog_generator";
import { InvalidYouTubeURLError, TranscriptUnavailableError, fetchTranscript, getVideoId } from "./transcript";
import { renderIndex, renderResult } from "./templates";

interface Env {
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_MODEL?: string;
}

const app = new Hono<{ Bindings: Env }>();

app.get("/", (c) => c.html(renderIndex()));

app.post("/generate", async (c) => {
  const body = await c.req.parseBody();
  const youtubeUrl = String(body.youtube_url ?? "");
  const apiKey = String(body.api_key ?? "");

  try {
    const videoId = getVideoId(youtubeUrl);
    const transcript = await fetchTranscript(videoId);
    const blogPost = await generateBlogPost(transcript, c.env, apiKey);
    return c.html(renderResult(youtubeUrl, blogPost));
  } catch (err) {
    if (err instanceof InvalidYouTubeURLError || err instanceof TranscriptUnavailableError) {
      return c.html(renderIndex({ error: err.message, youtubeUrl }));
    }
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return c.html(renderIndex({ error: message, youtubeUrl }));
  }
});

export default app;
