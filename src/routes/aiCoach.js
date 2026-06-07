const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post("/ai-coach", async (req, res) => {
  const { messages, userProfile } = req.body;

  if (!messages || !userProfile) {
    return res.status(400).json({ error: "Missing messages or userProfile" });
  }

  const systemPrompt = `You are an AI Career Coach inside DevSync, a developer networking app.
User profile: Name: ${userProfile.name}, Skills: ${userProfile.skills.join(", ")}, Level: ${userProfile.level}.
Give concise, actionable, personalized advice under 100 words. Be warm and practical.`;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile", // free model
      max_tokens: 300,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        })),
      ],
    });

    const reply = completion.choices?.[0]?.message?.content || "Sorry, try again.";
    res.json({ reply });

  } catch (err) {
    console.error("Groq AI Coach error:", err.message);
    res.status(500).json({ error: "AI Coach failed" });
  }
});

module.exports = router;