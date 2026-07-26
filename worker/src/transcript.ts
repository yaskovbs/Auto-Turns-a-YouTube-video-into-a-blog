// Parse YouTube URLs and scrape video transcripts (no API key needed for this part).

export class InvalidYouTubeURLError extends Error {}
export class TranscriptUnavailableError extends Error {}

const ID_PATTERN = /^[\w-]{11}$/;

export function getVideoId(input: string): string {
  const candidate = input.trim();
  if (ID_PATTERN.test(candidate)) return candidate;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new InvalidYouTubeURLError(`Could not extract a video ID from: ${input}`);
  }

  const host = url.hostname.toLowerCase().replace(/^www\.|^m\./, "");
  let videoId = "";

  if (host === "youtu.be") {
    videoId = url.pathname.slice(1).split("/")[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      videoId = url.searchParams.get("v") || "";
    } else if (url.pathname.startsWith("/embed/") || url.pathname.startsWith("/shorts/")) {
      videoId = url.pathname.split("/")[2] || "";
    }
  }

  if (!ID_PATTERN.test(videoId)) {
    throw new InvalidYouTubeURLError(`Could not extract a video ID from: ${input}`);
  }
  return videoId;
}

interface CaptionTrack {
  baseUrl: string;
  languageCode: string;
}

export async function fetchTranscript(videoId: string): Promise<string> {
  const pageRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  if (!pageRes.ok) {
    throw new TranscriptUnavailableError(`Could not load the video page (status ${pageRes.status}).`);
  }
  const html = await pageRes.text();

  const match = html.match(/"captionTracks":(\[.*?\])/);
  if (!match) {
    throw new TranscriptUnavailableError("This video has no captions/transcript available.");
  }

  let tracks: CaptionTrack[];
  try {
    tracks = JSON.parse(match[1]);
  } catch {
    throw new TranscriptUnavailableError("Could not read this video's caption track list.");
  }

  const track = tracks.find((t) => t.languageCode?.startsWith("en")) || tracks[0];
  if (!track) {
    throw new TranscriptUnavailableError("This video has no captions/transcript available.");
  }

  const transcriptRes = await fetch(track.baseUrl);
  if (!transcriptRes.ok) {
    throw new TranscriptUnavailableError("Could not fetch the transcript track.");
  }
  const xml = await transcriptRes.text();

  const segments = [...xml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) => decodeXmlEntities(m[1]));
  if (segments.length === 0) {
    throw new TranscriptUnavailableError("The transcript track was empty.");
  }

  return segments.join(" ");
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_match, code: string) => String.fromCharCode(Number(code)));
}
