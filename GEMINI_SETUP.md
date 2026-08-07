# Gemini AI Companion setup

The portfolio uses the stable `gemini-3.1-flash-lite` model through the serverless endpoint at `api/chat.js`.

## Vercel deployment

1. Import this repository into Vercel.
2. In **Project Settings → Environment Variables**, add:

   - `GEMINI_API_KEY`: your key from Google AI Studio.
   - `AI_ALLOWED_ORIGIN`: optional; set this only when the frontend is hosted on a different domain.

3. Redeploy the project.

The frontend calls `/api/chat` automatically when it is served from the same Vercel project.

## GitHub Pages

GitHub Pages only serves static files and cannot run `api/chat.js`. Host the `api` folder on Vercel or another serverless provider, then set this before the main inline script in `index.html`:

```html
<script>
    window.PORTFOLIO_AI_ENDPOINT = 'https://your-api-domain.example/api/chat';
</script>
```

Set `AI_ALLOWED_ORIGIN` on the API deployment to the exact GitHub Pages or custom-domain origin.

Never put `GEMINI_API_KEY` inside `index.html` or commit a real `.env` file.
