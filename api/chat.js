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
    const contents = Array.isArray(body.contents) ? body.contents : [];
    if (!contents.length || contents.length > 24) {
      return res.status(400).json({ error: 'A conversation with 1–24 messages is required.' });
    }

    // The Interactions API stateless mode requires structured Step objects.
    // Preserve user_input and model_output roles instead of flattening the chat.
    const inputSteps = contents.map((item) => {
      const role = item && item.role === 'model' ? 'model_output' : 'user_input';
      const parts = Array.isArray(item && item.parts) ? item.parts : [];
      const text = parts
        .map(part => part && typeof part.text === 'string' ? part.text : '')
        .filter(Boolean)
        .join('\n')
        .trim()
        .slice(0, 20000);

      if (!text) return null;
      return {
        type: role,
        content: [{ type: 'text', text }]
      };
    }).filter(Boolean);

    if (!inputSteps.length || inputSteps[inputSteps.length - 1].type !== 'user_input') {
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
    const generationConfig = Number.isFinite(requestedTemperature)
      ? { temperature: Math.max(0, Math.min(1.5, requestedTemperature)) }
      : { temperature: 0.7 };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55000);

    let upstream;
    try {
      upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim()
        },
        body: JSON.stringify({
          model: 'gemini-3.5-flash',
          input: inputSteps,
          system_instruction: systemText,
          generation_config: generationConfig,
          store: false
        }),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = data && data.error && data.error.message
        ? data.error.message
        : (data && data.message) || 'Gemini rejected the request.';
      const status = upstream.status === 401 || upstream.status === 403 ? 502
        : upstream.status === 429 ? 429
        : upstream.status >= 500 ? 502
        : 400;
      return res.status(status).json({ error: 'Gemini API error: ' + detail });
    }

    const answer = Array.isArray(data.steps)
      ? data.steps
          .filter(step => step && step.type === 'model_output' && Array.isArray(step.content))
          .flatMap(step => step.content)
          .filter(part => part && part.type === 'text' && typeof part.text === 'string')
          .map(part => part.text)
          .join('\n')
          .trim()
      : (typeof data.output_text === 'string' ? data.output_text.trim() : '');

    if (!answer) {
      return res.status(502).json({
        error: 'Gemini returned no text. Check the model access and API quota, then try again.'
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
