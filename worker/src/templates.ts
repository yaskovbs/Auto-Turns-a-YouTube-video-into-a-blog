export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STYLE = `
  :root {
    --bg: #f5f6fa;
    --card-bg: #ffffff;
    --text: #1a1a2e;
    --muted: #667085;
    --border: #e4e7ec;
    --accent: #4f46e5;
    --accent-hover: #4338ca;
    --accent-rgb: 79, 70, 229;
    --error-bg: #fef2f2;
    --error-text: #b42318;
    --error-border: #fecaca;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0f1117;
      --card-bg: #1a1d29;
      --text: #e6e8ee;
      --muted: #9aa1b1;
      --border: #2a2e3d;
      --accent: #818cf8;
      --accent-hover: #a5b4fc;
      --accent-rgb: 129, 140, 248;
      --error-bg: #2a1414;
      --error-text: #fca5a5;
      --error-border: #7f1d1d;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.55;
    display: flex;
    justify-content: center;
    padding: 2.5rem 1rem;
  }
  .wrap { width: 100%; max-width: 42rem; }
  .app-header { text-align: center; margin-bottom: 1.75rem; }
  .app-header .logo { font-size: 2.25rem; line-height: 1; margin-bottom: 0.5rem; }
  .app-header h1 { font-size: 1.5rem; margin: 0 0 0.35rem; }
  .app-header p { color: var(--muted); margin: 0; font-size: 0.95rem; }
  .card {
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.75rem;
    box-shadow: 0 1px 3px rgba(16, 24, 40, 0.06), 0 4px 12px rgba(16, 24, 40, 0.04);
  }
  form { display: flex; flex-direction: column; gap: 0.4rem; }
  label { font-weight: 600; font-size: 0.9rem; margin-top: 0.85rem; }
  label:first-of-type { margin-top: 0; }
  input[type="text"], input[type="password"] {
    width: 100%;
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--bg);
    color: var(--text);
    font-size: 0.95rem;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  input:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(var(--accent-rgb), 0.25);
  }
  .hint { font-size: 0.8rem; color: var(--muted); margin: 0.15rem 0 0; }
  button {
    margin-top: 1.25rem;
    padding: 0.7rem 1.1rem;
    border: none;
    border-radius: 10px;
    background: var(--accent);
    color: #fff;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s;
  }
  button:hover { background: var(--accent-hover); }
  button:disabled { opacity: 0.6; cursor: wait; }
  .error {
    margin-top: 1rem;
    padding: 0.75rem 1rem;
    border-radius: 10px;
    background: var(--error-bg);
    color: var(--error-text);
    border: 1px solid var(--error-border);
    font-size: 0.9rem;
  }
  .back-link { display: inline-block; margin-bottom: 1rem; color: var(--muted); text-decoration: none; font-size: 0.9rem; }
  .back-link:hover { color: var(--accent); }
  .source { font-size: 0.85rem; color: var(--muted); margin: 0 0 1.25rem; word-break: break-all; }
  .source a { color: inherit; }
  .blog-post {
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.9rem;
    line-height: 1.6;
    margin: 0;
  }
`;

export function renderIndex(options: { error?: string; youtubeUrl?: string } = {}): string {
  const { error, youtubeUrl = "" } = options;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>YouTube to Blog</title>
  <style>${STYLE}</style>
</head>
<body>
  <div class="wrap">
    <header class="app-header">
      <div class="logo">🎬📝</div>
      <h1>Turn a YouTube video into a blog post</h1>
      <p>Paste a link and your Anthropic API key — get a polished draft in seconds.</p>
    </header>
    <div class="card">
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
    </div>
  </div>
  <script>
    document.querySelector("form").addEventListener("submit", function () {
      var btn = this.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = "Generating…";
    });
  </script>
</body>
</html>`;
}

export function renderResult(youtubeUrl: string, blogPost: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Your blog post</title>
  <style>${STYLE}</style>
</head>
<body>
  <div class="wrap">
    <a class="back-link" href="/">&larr; Convert another video</a>
    <p class="source">Source: <a href="${escapeHtml(youtubeUrl)}">${escapeHtml(youtubeUrl)}</a></p>
    <div class="card">
      <pre class="blog-post">${escapeHtml(blogPost)}</pre>
    </div>
  </div>
</body>
</html>`;
}
