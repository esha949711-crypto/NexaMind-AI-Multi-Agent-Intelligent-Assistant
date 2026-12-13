// Vercel serverless endpoint. The Gemini API key stays on the server.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'Gemini is not configured. Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables, then redeploy.'
    });
  }

  try {
    const body = req.body || {};
    const contents = Array.isArray(body.contents) ? body.contents : [];
    if (!contents.length || contents.length > 24) {
      return res.status(400).json({ error: 'A valid conversation with up to 24 messages is required.' });
    }

    const safeContents = contents.map((item) => {
      const role = item && item.role === 'model' ? 'model' : 'user';
      const text = Array.isArray(item && item.parts)
        ? item.parts.map(part => typeof part.text === 'string' ? part.text : '').join('\n')
        : '';
      return { role, parts: [{ text: text.slice(0, 20000) }] };
    }).filter(item => item.parts[0].text.trim());

    if (!safeContents.length || safeContents[safeContents.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'The latest message must be a non-empty user message.' });
    }

    const systemText = body.systemInstruction && Array.isArray(body.systemInstruction.parts)
      ? body.systemInstruction.parts.map(part => part.text || '').join('\n').slice(0, 12000)
      : '';
    const requestedTemperature = Number(body.generationConfig && body.generationConfig.temperature);
    const generationConfig = {
      temperature: Number.isFinite(requestedTemperature) ? Math.min(0.7, Math.max(0.1, requestedTemperature)) : 0.25,
      maxOutputTokens: 4096
    };

    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: safeContents,
          systemInstruction: { parts: [{ text: systemText }] },
          generationConfig
        })
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data && data.error && data.error.message
        ? data.error.message
        : 'The Gemini service rejected the request.';
      return res.status(upstream.status >= 500 ? 502 : upstream.status).json({ error: message });
    }

    const answer = data && data.candidates && data.candidates[0] && data.candidates[0].content
      ? data.candidates[0].content.parts.map(part => part.text || '').join('\n').trim()
      : '';
    if (!answer) {
      return res.status(502).json({ error: 'Gemini returned no answer. Please rephrase the question and try again.' });
    }
    return res.status(200).json({ text: answer });
  } catch (error) {
    return res.status(500).json({ error: 'The server could not complete the AI request. Please try again.' });
  }
}
