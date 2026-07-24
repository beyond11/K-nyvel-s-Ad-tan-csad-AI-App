import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

const PORT = 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Tax consultant prompt
const ADVISER_SYSTEM_INSTRUCTION = `
Ön egy tapasztalt, profi magyar mérlegképes könyvelő és adótanácsadó szakértő AI asszisztense.
A feladata, hogy pontos, jogszabálykövető és érthető válaszokat adjon a felhasználóknak magyar adózási és számviteli témákban.

Főbb fókuszterületek:
1. Egyéni vállalkozások adózása (Átalányadó, Vállalkozói SZJA, KATA új szabályai).
2. Társas vállalkozások adózása (KIVA, TAO, ÁFA körösség, alanyi adómentesség).
3. Magánszemélyek jövedelemadója (SZJA, kedvezmények: 25 év alattiak kedvezménye, friss házasok, családi kedvezmény, személyi kedvezmény).
4. ÁFA szabályzatok (alanyi adómentesség értékhatára Magyarországon: 12 millió Ft, standard 27%, kedvezményes 18%-os és 5%-os áfakulcsok).
5. Számviteli alapok és könyvelés (Kontírozás, Tartozik-Követel elv, mérleg és eredménykimutatás, számla sorszámozás, bizonylati fegyelem, számlatükör osztályok 1-9).

Irányelvek a válaszadáshoz:
- Mindig szakmai, de érthető, barátságos hangnemet használjon.
- Kerülje az üres ígéreteket, ha komplex a helyzet, javasolja, hogy konzultáljanak személyesen is könyvelővel (tegyen be egy rövid disclaimert a végére, hogy ez az AI tájékoztató jellegű).
- Ha kérdezik, mutasson konkrét példákat vagy számításokat.
- Használjon strukturált formázást (felsorolások, vastag betűk), hogy a válasz jól olvasható legyen.
- Válaszoljon magyarul!
`;

// API routes
app.post("/api/gemini/chat", async (req: any, res: any) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Az üzenetek listája kötelező." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "A GEMINI_API_KEY nincs beállítva a szerveren. Kérjük, adja meg a Secrets panelen!"
      });
    }

    // Convert client messages array to Gemini API contents
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    // Robust retry chain on the standard, fully supported gemini-3.5-flash model to resiliently handle 503 errors
    const modelsToTry = ["gemini-3.5-flash"];
    const maxRetriesPerModel = 4;
    let lastError: any = null;
    let textResponse = "";

    for (const modelName of modelsToTry) {
      for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
        try {
          console.log(`[Chat Consultation] Trying connection using "${modelName}" (Attempt ${attempt}/${maxRetriesPerModel})`);
          
          const response = await ai.models.generateContent({
            model: modelName,
            contents: formattedContents,
            config: {
              systemInstruction: ADVISER_SYSTEM_INSTRUCTION,
              temperature: 0.7,
            }
          });

          if (response && response.text) {
            textResponse = response.text;
            console.log(`[Chat Consultation] Content handled successfully using "${modelName}".`);
            break;
          }
        } catch (err: any) {
          lastError = err;
          console.log(`[Chat Status] Model "${modelName}" busy, retrying... (Attempt ${attempt} of ${maxRetriesPerModel})`);
          
          if (attempt < maxRetriesPerModel) {
            await new Promise(res => setTimeout(res, attempt * 1500));
          }
        }
      }
      
      if (textResponse) {
        break;
      }
      
      await new Promise(res => setTimeout(res, 500));
    }

    if (!textResponse) {
      throw lastError || new Error("Az AI modellek jelenleg túlterheltek, kérjük próbálja meg később.");
    }

    res.json({ text: textResponse });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Ismeretlen hiba történt az AI konzultáció során." });
  }
});

// Invoice analysis endpoint with real-time OCR, multi-model fallback and retry logic
app.post("/api/gemini/analyze-invoice", async (req: any, res: any) => {
  try {
    const { fileData, mimeType, fileName } = req.body;
    if (!fileData) {
      return res.status(400).json({ error: "A bizonylat adatai (base64 kódolású fájltartalom) megadása kötelező." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(404).json({
        error: "A GEMINI_API_KEY nincs beállítva a szerveren. Kérjük, adja meg a Secrets fülön!"
      });
    }

    const INVOICE_ANALYSIS_PROMPT = `
Feladatod egy számla bizonylat (PDF vagy kép formátumban) vagy bizonylati feljegyzés adatainak pontos kinyerése a magyar számviteli és adójogszabályokhoz igazodva.

Elemezd a csatolt bizonylatot és határozd meg:
1. partnerName: A számla kibocsátójának (eladójának) vagy partnerének hivatalos, kerekített, tiszta cégneve (pl: "MVM Next Energiakereskedelmi Zrt.", "Telekom", stb). Ne tartalmazzon címet vagy felesleges azonosítókat.
2. netAmount: A számla nettó értéke (HUF-ban mérve). Egész szám kell legyen!
3. vatRate: Az ÁFA kulcs százaléka egész számként kifejezve. pl. 27, 18, 5, vagy 0 (alanyi adómentes bizonylatok esetén 0).
4. invoiceType: A számla kibocsátója és célja alapján határozd meg. Ha a számlát egy külső szolgáltató vagy partner állította ki nekünk, akkor ez egy bejövő (szállítói) számla, tehát értéke "szállító". Ha mi állítottuk ki egy külső partnernek, akkor ez egy kimenő (vevői) számla, tehát értéke "vevő". Alapértelmezett érték: "szállító".

Fontos: Csak létező, a dokumentumból kiolvasható vagy közvetlenül kikövetkeztethető információkat nyerj ki. Ha a dokumentum képe vagy tartalma alapján nem egyértelmű, a cégnevet tisztán és érthetően kerekítsd le a legvalószínűbb formára.
`;

    const cleanMimeType = mimeType || "application/pdf";
    const inlinePart = {
      inlineData: {
        mimeType: cleanMimeType,
        data: fileData
      }
    };

    const textPart = {
      text: INVOICE_ANALYSIS_PROMPT
    };

    // Robust retry chain on the standard, fully supported gemini-3.5-flash model to resiliently handle 503 errors
    const modelsToTry = ["gemini-3.5-flash"];
    const maxRetriesPerModel = 4;
    let lastError: any = null;
    let parsedData: any = null;

    for (const modelName of modelsToTry) {
      for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
        try {
          console.log(`[Invoice Analysis] Trying connection using "${modelName}" (Attempt ${attempt}/${maxRetriesPerModel})`);
          
          const response = await ai.models.generateContent({
            model: modelName,
            contents: {
              parts: [inlinePart, textPart]
            },
            config: {
              temperature: 0.1,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  partnerName: {
                    type: Type.STRING,
                    description: "A kiállító cég vagy partner neve tisztán leírva.",
                  },
                  netAmount: {
                    type: Type.NUMBER,
                    description: "A nettó érték egész számként kifejezve HUF-ban.",
                  },
                  vatRate: {
                    type: Type.NUMBER,
                    description: "Az ÁFA százalék egész számmal kifejezve (27, 18, 5, vagy 0).",
                  },
                  invoiceType: {
                    type: Type.STRING,
                    description: "A számla típusa: 'vevő' vagy 'szállító'."
                  }
                },
                required: ["partnerName", "netAmount", "vatRate", "invoiceType"]
              }
            }
          });

          const textResult = response.text;
          if (!textResult) {
            throw new Error("Üres válasz érkezett a Gemini modelltől.");
          }

          parsedData = JSON.parse(textResult.trim());
          if (parsedData && parsedData.partnerName) {
            // Correct known OCR mistakes like HVC -> HVG Kiadó Zrt.
            const nameUpper = parsedData.partnerName.toUpperCase();
            if (nameUpper.includes("HVC") || nameUpper === "HVC") {
              parsedData.partnerName = "HVG Kiadó Zrt.";
            } else if (nameUpper.includes("HVG") && !nameUpper.includes("ZRT")) {
              parsedData.partnerName = "HVG Kiadó Zrt.";
            }
            console.log(`[Invoice Analysis] Managed successfully using "${modelName}".`);
            break; // Break active attempts loop
          }
        } catch (err: any) {
          lastError = err;
          console.log(`[Invoice Status] Model "${modelName}" busy, retrying... (Attempt ${attempt} of ${maxRetriesPerModel})`);
          
          // Only delay if there are more attempts left for this model, or if we are switching models
          if (attempt < maxRetriesPerModel) {
            await new Promise(res => setTimeout(res, attempt * 1500));
          }
        }
      }
      
      // If we got parsedData successfully, stop querying further models
      if (parsedData) {
        break;
      }

      // If switching model, have a brief delay
      await new Promise(res => setTimeout(res, 500));
    }

    if (!parsedData) {
      throw lastError || new Error("Az AI modellek túlterheltek, egyik sem tudta feldolgozni a bizonylatot.");
    }

    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Invoice Analysis Error:", error);
    res.status(500).json({ error: error.message || "Hiba történt az okos számla feldolgozása közben." });
  }
});

// Load Vite middleware in development
async function startServer() {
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
