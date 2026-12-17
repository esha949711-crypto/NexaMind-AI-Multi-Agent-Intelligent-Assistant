// Secure Vercel serverless endpoint for NexaMind AI chat.
// Keep GEMINI_API_KEY in Vercel Environment Variables; never expose it in the browser.
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is missing. Add it in Vercel → Project Settings → Environment Variables (Production), then redeploy.'
    });
  }

  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const incoming = Array.isArray(body.contents) ? body.contents : [];
    if (!incoming.length || incoming.length > 24) {
      return res.status(400).json({ error: 'A conversation with 1–24 messages is required.' });
    }

    const contents = incoming.map((item) => {
      const role = item && item.role === 'model' ? 'model' : 'user';
      const parts = Array.isArray(item && item.parts) ? item.parts : [];
      const text = parts
        .map(part => part && typeof part.text === 'string' ? part.text : '')
        .filter(Boolean)
        .join('\n')
        .trim()
        .slice(0, 20000);
      return text ? { role, parts: [{ text }] } : null;
    }).filter(Boolean);

    if (!contents.length || contents[contents.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'The latest message must be a non-empty user message.' });
    }

    const systemParts = body.systemInstruction && Array.isArray(body.systemInstruction.parts)
      ? body.systemInstruction.parts
      : [];
    const systemText = systemParts
      .map(part => part && typeof part.text === 'string' ? part.text : '')
      .filter(Boolean)
      .join('\n')
      .slice(0, 12000) ||
      'You are NexaMind AI. Answer naturally, accurately, and directly.';

    const requestedTemperature = body.generationConfig && Number(body.generationConfig.temperature);
    const temperature = Number.isFinite(requestedTemperature)
      ? Math.max(0, Math.min(1.5, requestedTemperature))
      : 0.7;

    // Use Gemini's standard generateContent request shape. This preserves the
    // complete user/model text turns supplied by the browser without converting
    // them into incomplete Interactions API step objects.
    const model = (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();
    if (!/^[A-Za-z0-9._-]+$/.test(model)) {
      return res.status(500).json({ error: 'GEMINI_MODEL contains unsupported characters.' });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55000);
    let upstream;
    let data;
    try {
      upstream = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey.trim()
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemText }] },
            contents,
            generationConfig: { temperature }
          }),
          signal: controller.signal
        }
      );
      data = await upstream.json().catch(() => ({}));
    } finally {
      clearTimeout(timeout);
    }
    if (!upstream.ok) {
      const detail = data && data.error && data.error.message
        ? data.error.message
        : 'Gemini rejected the request.';
      const status = upstream.status === 401 || upstream.status === 403 ? 502
        : upstream.status === 429 ? 429
        : upstream.status >= 500 ? 502
        : 400;
      return res.status(status).json({ error: 'Gemini API error: ' + detail });
    }

    const candidate = Array.isArray(data.candidates) ? data.candidates[0] : null;
    const answer = candidate && candidate.content && Array.isArray(candidate.content.parts)
      ? candidate.content.parts
          .filter(part => part && typeof part.text === 'string')
          .map(part => part.text)
          .join('\n')
          .trim()
      : '';

    if (!answer) {
      const reason = candidate && candidate.finishReason
        ? ' Gemini finish reason: ' + candidate.finishReason + '.'
        : '';
      const block = data.promptFeedback && data.promptFeedback.blockReason
        ? ' Prompt block reason: ' + data.promptFeedback.blockReason + '.'
        : '';
      return res.status(502).json({
        error: 'Gemini returned no text.' + reason + block + ' Check model access, safety feedback, and API quota.'
      });
    }

    return res.status(200).json({ text: answer });
  } catch (error) {
    const timedOut = error && error.name === 'AbortError';
    return res.status(timedOut ? 504 : 500).json({
      error: timedOut
        ? 'The AI request timed out. Please try again.'
        : 'The chat server could not complete the request. Please check the Vercel function logs.'
    });
  }
};
