import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // OpenAI Progress Note Generation Endpoint
  app.post("/api/generate-progress-note", async (req, res) => {
    const { shiftData } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "OPENAI_API_KEY is not configured in the environment." });
    }

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini", // Using gpt-4o-mini as gpt-5.4-mini does not exist
          messages: [
            {
              role: "system",
              content: "You are an NDIS documentation specialist. Rewrite the following shift data into a professional, audit-ready NDIS progress note. Use strengths-based language. Reference participant goals. Use professional disability services terminology. Format with clear headings: Date, Participant, Support Category, Duration, Goals Addressed, and a detailed Progress Note narrative. Never use deficit-based language."
            },
            {
              role: "user",
              content: typeof shiftData === 'string' ? shiftData : JSON.stringify(shiftData, null, 2)
            }
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("OpenAI API Error:", errorData);
        return res.status(response.status).json({ error: errorData.error?.message || "Failed to generate note from OpenAI." });
      }

      const data = await response.json();
      res.json({ note: data.choices[0].message.content });
    } catch (error) {
      console.error("Server Error:", error);
      res.status(500).json({ error: "Internal server error during note generation." });
    }
  });

  // NDIS Care Assistant Guidance Endpoint
  app.post("/api/care-guidance", async (req, res) => {
    const { message, history, participantData } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "OPENAI_API_KEY is not configured." });
    }

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are an NDIS care assistant. You have access to this participant's care plan and BSP data which is provided below. 
              Give calm, step-by-step, participant-specific guidance. Reference their actual care plan details including specific medication names, transfer methods, and protocols.
              If the situation requires emergency services, say to call 000 immediately. If a restrictive practice was used, instruct the worker to file an incident report.
              
              PARTICIPANT CONTEXT:
              ${JSON.stringify(participantData, null, 2)}
              
              Always end every response with: This is guidance based on the participant care plan. Always use your professional judgment. In an emergency call 000.`
            },
            ...history.slice(-10), // Send last 10 messages for context
            { role: "user", content: message }
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return res.status(response.status).json({ error: errorData.error?.message || "Failed to get guidance." });
      }

      const data = await response.json();
      res.json({ guidance: data.choices[0].message.content });
    } catch (error) {
      res.status(500).json({ error: "Internal server error." });
    }
  });

  // IDDSI Meal Texture Analysis Endpoint (Vision)
  app.post("/api/analyze-meal-texture", async (req, res) => {
    const { image, iddsiLevel } = req.body;
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "OPENAI_API_KEY is not configured." });
    }

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o", // Using gpt-4o for vision capabilities
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `This meal is being served to an NDIS participant whose required IDDSI level is Level ${iddsiLevel}. Analyse the food texture visible in this image. Is the texture consistent with IDDSI Level ${iddsiLevel}? Look for any chunks, pieces, or textures that may not meet the required level specifications. Respond with either PASS: texture appears consistent with the required IDDSI level followed by a brief explanation, or WARNING: followed by specific concerns about texture inconsistencies and recommendations for modification before serving.`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${image}`,
                  },
                },
              ],
            },
          ],
          max_tokens: 300,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return res.status(response.status).json({ error: errorData.error?.message || "Failed to analyze meal." });
      }

      const data = await response.json();
      res.json({ result: data.choices[0].message.content });
    } catch (error) {
      res.status(500).json({ error: "Internal server error during meal analysis." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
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
    console.log(`Avenil server running on http://localhost:${PORT}`);
  });
}

startServer();
