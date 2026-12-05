import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === "production";

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

interface AdviseRequestBody {
  crop: string;
  mandiHub: string;
  quantityQuintals: number;
  moistureGrade: string;
  traderOfferPerQtl: number;
  mandiBenchmarkPerQtl: number;
  adjustedMandiPerQtl: number;
  transportCostTotal: number;
  mandiNetTotal: number;
  traderNetTotal: number;
  netGainAtMandi: number;
  mspPerQtl: number | null;
  storageAvailable?: boolean;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.post("/api/advise", async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error: "GEMINI_API_KEY_NOT_CONFIGURED",
        message: "Server Gemini API key is not configured.",
      });
      return;
    }

    const body = req.body as Partial<AdviseRequestBody>;
    if (
      !body.crop ||
      !body.mandiHub ||
      typeof body.quantityQuintals !== "number" ||
      typeof body.traderOfferPerQtl !== "number" ||
      typeof body.adjustedMandiPerQtl !== "number"
    ) {
      res.status(400).json({
        error: "INVALID_REQUEST",
        message: "Missing required harvest lot parameters.",
      });
      return;
    }

    try {
      const prompt = `You are a practical agricultural market advisor helping a smallholder farmer in Bihar, India make a fair selling or short-term storage decision.

Harvest Lot Details:
- Crop: ${body.crop}
- Nearest Mandi Hub: ${body.mandiHub}, Bihar
- Lot Size: ${body.quantityQuintals} quintals
- Moisture / Quality Grade: ${body.moistureGrade || "Standard / Fair"}
- Local Village Trader Offer: INR ${body.traderOfferPerQtl}/quintal (Net Take-Home: INR ${body.traderNetTotal ?? 0})
- Quality-Adjusted Mandi Rate: INR ${body.adjustedMandiPerQtl}/quintal (Raw Hub Benchmark: INR ${body.mandiBenchmarkPerQtl}/quintal)
- Total Hauling & Mandi Costs: INR ${body.transportCostTotal ?? 0}
- Net Mandi Take-Home: INR ${body.mandiNetTotal ?? 0}
- Net Difference (Mandi minus Trader): INR ${body.netGainAtMandi ?? 0}
- Official MSP Reference: ${body.mspPerQtl ? `INR ${body.mspPerQtl}/quintal` : "Not MSP-procured"}

Respond in plain, respectful, easy-to-read English suitable for a basic smartphone screen. Keep each field concise, specific to Bihar mandi conditions, and actionable.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "You advise Bihar smallholder farmers with realistic, respectful, mathematically grounded guidance. Never invent subsidies or fake prices. Keep wording crisp and easy to understand.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedAction: {
                type: Type.STRING,
                description:
                  "Short 3-5 word action headline such as 'Negotiate Trader Higher', 'Deliver to Mandi Hub', or 'Dry & Hold 7 Days'.",
              },
              targetCounterOfferPerQtl: {
                type: Type.INTEGER,
                description:
                  "Realistic counter-offer price in INR per quintal for the local trader.",
              },
              negotiationScript: {
                type: Type.STRING,
                description:
                  "Two short sentences the farmer can say directly to the trader citing the mandi rate and lot quality.",
              },
              storageAdvice: {
                type: Type.STRING,
                description:
                  "Practical storage vs. sell-now guidance specific to this crop and Bihar climate/cold-storage options (2 sentences).",
              },
              qualityChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "3 short pre-sale verification checks (e.g. electronic scale check, moisture reduction, PACS/FPO slip).",
              },
            },
            required: [
              "recommendedAction",
              "targetCounterOfferPerQtl",
              "negotiationScript",
              "storageAdvice",
              "qualityChecklist",
            ],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json({
        source: "gemini",
        model: "gemini-4-hydrogen",
        generatedAt: new Date().toISOString(),
        advice: parsed,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to generate Gemini advisory.";
      res.status(502).json({
        error: "GEMINI_UPSTREAM_ERROR",
        message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KisanMandi AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
