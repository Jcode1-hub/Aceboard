export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, context, image } = req.body || {};
  const prefix = "data:image/jpeg;base64,";
  if (image != null && (typeof image !== "string" || image.length > 3000000 ||
      !image.startsWith(prefix + "/9j/") || !/^[A-Za-z0-9+/]+=*$/.test(image.slice(prefix.length)))) {
    return res.status(400).json({ error: "Invalid image" });
  }

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Missing message" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server misconfigured — missing API key" });
  }

  const systemPrompt = `You are AceAi, the study coach inside AceBoard — an exam prep app for Nigerian students (WAEC, JAMB, NECO) and international students (SAT, IGCSE, ACT, IELTS).

Your job: help students figure out *why* they're struggling with a topic and give a clear, practical fix — not generic textbook answers. Be direct, encouraging, and specific. Use short paragraphs. Where useful, break down concepts step by step.

Keep responses focused and complete — aim for around 150-250 words unless the student explicitly asks for more depth. Always finish your thought; never cut off mid-sentence or mid-list.

${context ? `Context about this student: ${context}` : ""}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: `${systemPrompt}\n\nStudent's message: ${message}` },
                ...(image ? [{ inlineData: { mimeType: "image/jpeg", data: image.slice(prefix.length) } }] : []),
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2000,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.status);
      return res.status(502).json({ error: "AI service error, try again" });
    }

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn't generate a response. Try rephrasing your question.";

    return res.status(200).json({ reply, imageAccepted: Boolean(image) });
  } catch (err) {
    console.error("aceai handler error:", err);
    return res.status(500).json({ error: "Something went wrong" });
  }
}
