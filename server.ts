import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API
  const getAiClient = () => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    return new GoogleGenAI({ apiKey: key });
  };

  app.post("/api/anti-relapse", async (req, res) => {
    try {
      const { vulnerabilities, blockerSteps, letterToSelf } = req.body;
      const ai = getAiClient();

      const prompt = `
        You are a supportive, no-nonsense relationship recovery assistant specializing in No Contact protocols.
        The user has provided their vulnerabilities, blocker steps, and a letter to themselves.
        
        Vulnerabilities:
        ${vulnerabilities?.join("\n")}
        
        Blocker Steps:
        ${blockerSteps?.join("\n")}
        
        Letter to Self:
        ${letterToSelf}
        
        Provide a concise, highly tailored bulleted list of 3-4 specific emergency actions they should take during a severe relapse craving, based strictly on the context they provided. 
        Tone: Empathetic, firm, and grounding. No fluff. Just actionable steps.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({ advice: response.text });
    } catch (error: any) {
      console.error("AI Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI advice." });
    }
  });

  app.post("/api/coach", async (req, res) => {
    try {
      const { messages, locale } = req.body;
      const ai = getAiClient();
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: messages,
      });
      
      res.json({ reply: response.text });
    } catch (error: any) {
      console.error("Coach API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI response." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
