const MODEL = 'gemini-3.1-flash-live-preview';
const TOKEN_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/auth_tokens';

const json = (payload, status = 200, headers = {}) => new Response(JSON.stringify(payload), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  },
});

const corsHeaders = (request, env) => {
  const allowedOrigin = env.AI_ALLOWED_ORIGIN;
  const origin = request.headers.get('Origin');
  return allowedOrigin && origin === allowedOrigin
    ? { 'Access-Control-Allow-Origin': allowedOrigin, Vary: 'Origin' }
    : {};
};

export async function onRequestOptions({ request, env }) {
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(request, env),
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
    },
  });
}

export async function onRequestPost({ request, env }) {
  const headers = corsHeaders(request, env);
  const apiKey = env.GEMINI_API_KEY;

  if (!apiKey) {
    return json({ error: 'GEMINI_API_KEY is not configured on the server.' }, 500, headers);
  }

  const now = Date.now();
  try {
    const response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
        liveConnectConstraints: {
          model: `models/${MODEL}`,
          config: {
            sessionResumption: {},
            responseModalities: ['AUDIO'],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
        },
      }),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.name) {
      console.error('Gemini Live token error:', payload?.error?.message || response.status);
      return json({ error: 'Gemini Live could not issue a session token.' }, 502, headers);
    }

    return json({ token: payload.name, model: MODEL }, 200, headers);
  } catch (error) {
    console.error('Gemini Live token request failed:', error);
    return json({ error: 'Unable to reach Gemini Live right now.' }, 502, headers);
  }
}
