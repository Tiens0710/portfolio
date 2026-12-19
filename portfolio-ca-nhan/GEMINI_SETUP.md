# Gemini AI Companion setup

The portfolio lives in `portfolio-ca-nhan/` within the repository. Run local
Cloudflare Pages commands from that folder. On Vercel, use the repository root
so the root `vercel.json` and `api/` entries are included.

The portfolio uses two Gemini paths:

- `gemini-3.1-flash-live-preview` for the orb's real-time voice conversation.
- `gemini-3.1-flash-lite` for the text chat fallback.

## Vercel deployment

1. Import this repository into Vercel and leave **Root Directory** at the repository root.
2. In **Project Settings → Environment Variables**, add:

   - `GEMINI_API_KEY`: your key from Google AI Studio.
   - `AI_ALLOWED_ORIGIN`: optional; set this only when the frontend is hosted on a different domain.

3. Redeploy the project.

The frontend calls `/api/chat` and `/api/live-token` on the same Vercel project.
The build publishes only `index.html` and the portfolio's `assets/` directory.

## Cloudflare Pages deployment

The `functions/api/` directory contains Cloudflare Pages Functions for both `/api/chat` and `/api/live-token`.

1. Open the `portfolio` Pages project and go to **Settings → Variables and Secrets**.
2. Add `GEMINI_API_KEY` as a **Secret** for both Production and Preview if you use preview deployments.
3. Optionally add `AI_ALLOWED_ORIGIN` only when the frontend is hosted on a different origin.
4. Save the variables and trigger a new deployment.

When the visitor taps the orb, the browser requests a short-lived Live API token from `/api/live-token`. The Gemini API key stays inside the Cloudflare Function and is never sent to the browser. The voice session then connects directly to Gemini over WebSocket for lower latency.

Because the Live model and ephemeral tokens are currently Preview features, a microphone permission prompt is expected the first time the orb is opened.

## Local testing

1. Copy `.dev.vars.example` to `.dev.vars`.
2. Put your Gemini API key in `.dev.vars`:

```text
GEMINI_API_KEY=your_key_here
```

3. From `portfolio-ca-nhan` in PowerShell, create a static directory containing
   only the public page, then run Cloudflare Pages from the project folder:

```powershell
$portfolioPublic = Join-Path ([IO.Path]::GetTempPath()) ('portfolio-public-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $portfolioPublic | Out-Null
Copy-Item -LiteralPath .\index.html -Destination $portfolioPublic
Copy-Item -LiteralPath .\assets -Destination $portfolioPublic -Recurse
npx wrangler pages dev $portfolioPublic --ip 127.0.0.1 --port 8787
```

4. Open `http://127.0.0.1:8787/`, then tap the orb. To preview changes to
   `index.html` or `assets`, copy the updated files into the static directory again.

Wrangler loads `.dev.vars` from the project folder. Keep that file outside the
static directory and out of Git.

## GitHub Pages

GitHub Pages only serves static files and cannot run `api/chat.js`. Host the `api` folder on Vercel or another serverless provider, then set this before the main inline script in `index.html`:

```html
<script>
    window.PORTFOLIO_AI_ENDPOINT = 'https://your-api-domain.example/api/chat';
</script>
```

Set `AI_ALLOWED_ORIGIN` on the API deployment to the exact GitHub Pages or custom-domain origin.

Never put `GEMINI_API_KEY` inside `index.html` or commit a real `.env` file.
