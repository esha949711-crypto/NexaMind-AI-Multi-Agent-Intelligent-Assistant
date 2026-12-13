// Vercel serverless endpoint. The Gemini API key stays on the server.
// Uses Google's Interactions API with Gemini 3.5 Flash-Lite.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return res.status(503).json({
      error: 'Server configuration error: GEMINI_API_KEY is missing from this Vercel deployment. Add it to the Production environment and redeploy.'
    });
  }

  try {
    const body = req.body || {};
    const contents = Array.isArray(body.contents) ? body.contents : [];
    if (!contents.length || contents.length > 24) {
      return res.status(400).json({ error: 'A valid conversation with up to 24 messages is required.' });
    }

    const safeContents = contents.map((item) => {
      const role = item && item.role === 'model' ? 'assistant' : 'user';
      const message = Array.isArray(item && item.parts)
        ? item.parts.map(part => typeof part.text === 'string' ? part.text : '').join('\n')
        : '';
      return { role, text: message.slice(0, 20000) };
    }).filter(item => item.text.trim());

    if (!safeContents.length || safeContents[safeContents.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'The latest message must be a non-empty user message.' });
    }

    const systemText = body.systemInstruction && Array.isArray(body.systemInstruction.parts)
      ? body.systemInstruction.parts.map(part => part.text || '').join('\n').slice(0, 12000)
      : 'You are NexaMind AI, a helpful and accurate assistant. Answer the exact question, distinguish facts from uncertainty, do not invent information, and ask a concise clarification when essential details are missing.';

    // The frontend currently sends role-based history. Convert it into a clear
    // transcript so the Interactions API receives the full context in one input.
    const transcript = safeContents.map(item =>
      (item.role === 'assistant' ? 'Assistant' : 'User') + ':\n' + item.text
    ).join('\n\n');

    const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey.trim()
      },
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        system_instruction: systemText,
        input: transcript
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data && data.error && data.error.message
        ? data.error.message
        : 'The Gemini Interactions API rejected the request.';
      const status = upstream.status === 401 || upstream.status === 403 ? 502
        : upstream.status === 429 ? 429
        : upstream.status >= 500 ? 502
        : upstream.status;
      return res.status(status).json({
        error: 'Gemini API error (' + upstream.status + '): ' + message
      });
    }

    const answer = Array.isArray(data.steps)
      ? data.steps
          .filter(step => step && step.type === 'model_output' && Array.isArray(step.content))
          .flatMap(step => step.content)
          .filter(part => part && part.type === 'text' && typeof part.text === 'string')
          .map(part => part.text)
          .join('\n')
          .trim()
      : '';

    if (!answer) {
      return res.status(502).json({
        error: 'Gemini completed the request but returned no text. Please try again or rephrase your question.'
      });
    }

    return res.status(200).json({ text: answer });
  } catch (error) {
    return res.status(500).json({
      error: 'The server could not complete the Gemini request. Please try again.'
    });
  }
};
