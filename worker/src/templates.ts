export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STYLE = `
  body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; }
  form { display: flex; flex-direction: column; gap: 0.25rem; }
  label { font-weight: 600; margin-top: 0.5rem; }
  input[type="text"], input[type="password"] { width: 100%; padding: 0.5rem; box-sizing: border-box; }
  button { margin-top: 1rem; padding: 0.5rem 1rem; align-self: start; }
  .hint { font-size: 0.85rem; color: #666; margin: 0; }
  .error { color: #b00020; }
  .blog-post { white-space: pre-wrap; }
`;

export function renderIndex(options: { error?: string; youtubeUrl?: string } = {}): string {
  const { error, youtubeUrl = "" } = options;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>YouTube to Blog</title>
  <style>${STYLE}</style>
</head>
<body>
  <main>
    <h1>Turn a YouTube video into a blog post</h1>
    <form action="/generate" method="post">
      <label for="youtube_url">YouTube URL</label>
      <input
        id="youtube_url"
        name="youtube_url"
        type="text"
        placeholder="https://www.youtube.com/watch?v=..."
        value="${escapeHtml(youtubeUrl)}"
        required
      >
      <label for="api_key">Anthropic API Key</label>
      <input
        id="api_key"
        name="api_key"
        type="password"
        placeholder="sk-ant-..."
        autocomplete="off"
        required
      >
      <p class="hint">Your key is used only for this request and is never stored or logged.</p>
      <button type="submit">Generate blog post</button>
    </form>
    ${error ? `<p class="error">${escapeHtml(error)}</p>` : ""}
  </main>
</body>
</html>`;
}

export function renderResult(youtubeUrl: string, blogPost: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Your blog post</title>
  <style>${STYLE}</style>
</head>
<body>
  <main>
    <p><a href="/">&larr; Convert another video</a></p>
    <p>Source: <a href="${escapeHtml(youtubeUrl)}">${escapeHtml(youtubeUrl)}</a></p>
    <pre class="blog-post">${escapeHtml(blogPost)}</pre>
  </main>
</body>
</html>`;
}
