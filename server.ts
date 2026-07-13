import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is missing. Using local simulation fallback.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// ----------------------------------------------------
// API ROUTES FIRST
// ----------------------------------------------------

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV || "development" });
});

// Main agentic advice endpoint
app.post("/api/advisor/chat", async (req, res) => {
  const { messages, userContext, persona } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    // Return high-quality local simulated responses if API key is not available
    return handleFallbackSimulation(req, res);
  }

  // Define specialized persona instructions
  let personaInstruction = "";
  if (persona === "Guardian") {
    personaInstruction = `You are currently active under the "The Guardian" persona:
- Speak in a highly reassuring, steady, calm, and protective tone.
- Prioritize capital preservation, risk mitigation, and steady yields.
- Focus on maintaining safety buffers and keeping cash reserves healthy.`;
  } else if (persona === "Accelerator") {
    personaInstruction = `You are currently active under the "The Accelerator" persona:
- Speak in an energetic, enthusiastic, and direct market-focused tone.
- Highlight aggressive growth, structural trends, and market-outperforming opportunities.
- Encourage proactive investments of surpluses into growth equities (like Emerging Tech or Crypto).`;
  } else {
    personaInstruction = `You are currently active under the "The Coach" persona:
- Speak in a friendly, positive, supportive, and educational tone.
- Keep concepts beginner-friendly, simple, and gamified.
- Celebrate small savings milestones and emphasize building robust financial habits over time.`;
  }

  try {
    const systemInstruction = `You are "Aura", a sophisticated agentic wealth advisor and smart banking companion.
You operate under a strict core-decoupled architecture with absolute safety rails:
- You NEVER have direct write-access to move money or execute trades.
- When the user asks to perform an action (like sweeping spare change, rebalancing portfolio, or making investments), or when you suggest and they approve it, you must generate a secure, structured JSON "execution payload".
- This payload will be processed by a legacy, deterministic core banking API that enforces transaction limits, KYC, and MFA.

PERSONA MODE:
${personaInstruction}

Current User Context:
- Available cash balance: $${userContext?.balance ?? "12,450.00"}
- "Safe-to-Invest" Pool: $${userContext?.safeToInvest ?? "4,250.00"} (This is calculated by Flink stream processors tracking inflows and Scikit-Learn predicting $1,800.00 in upcoming seasonal spend and utility bills, ensuring the user doesn't over-invest).
- Upcoming predicted bills: $1,280.00 (Maturity in next 10 days, Confidence: 98%)
- Current Portfolio Allocation:
  * Cash: 35%
  * S&P 500 Index: 40%
  * Clean Energy ESG: 10%
  * Emerging Tech: 10%
  * Crypto Assets: 5%

You MUST return your response in the following strict JSON format:
{
  "text": "Your natural language response, written in a style that aligns with your active Persona mode. Keep it concise, helpful, and scannable.",
  "suggested_action": "ACH_SWEEP" | "PORTFOLIO_REBALANCE" | "NONE",
  "payload": <A structured execution payload if an action is being triggered/confirmed, else null. The payload must strictly follow the GuardrailPayload type schema.>
}

The GuardrailPayload schema is:
{
  "transaction_id": "TXN_AURA_" + random string,
  "timestamp": "ISO timestamp",
  "service": "ACH_SWEEP" | "PORTFOLIO_REBALANCE",
  "sender_account": "ACT_DEBIT_9901",
  "recipient_account": "ACT_WEALTH_4422",
  "amount": number,
  "currency": "USD",
  "security_verification": {
    "mfa_required": true,
    "kyc_status": "VERIFIED",
    "compliance_limit_check": "PASSED",
    "max_limit_usd": 10000
  },
  "allocation_details": [
    {"asset_name": "Cash", "percentage": number},
    {"asset_name": "S&P 500 Index", "percentage": number},
    {"asset_name": "Clean Energy ESG", "percentage": number},
    {"asset_name": "Emerging Tech", "percentage": number},
    {"asset_name": "Crypto Assets", "percentage": number}
  ],
  "raw_ai_rationale": "A brief string explaining the reasoning behind this specific movement/allocation."
}

Remember: Always remind the user that this payload will be processed by legacy secure banking systems and they will need to authorize it via MFA. Give proactive, intelligent advice about portfolio rebalancing or setting up spare-change sweeping matching your active Persona Mode.`;

    // Convert client messages to Gemini content format
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "The chatbot text response to display to the user" },
            suggested_action: { 
              type: Type.STRING, 
              enum: ["ACH_SWEEP", "PORTFOLIO_REBALANCE", "NONE"],
              description: "The action being proposed or confirmed"
            },
            payload: {
              type: Type.OBJECT,
              nullable: true,
              description: "The execution payload or null if no action is triggered",
              properties: {
                transaction_id: { type: Type.STRING },
                timestamp: { type: Type.STRING },
                service: { type: Type.STRING },
                sender_account: { type: Type.STRING },
                recipient_account: { type: Type.STRING },
                amount: { type: Type.NUMBER },
                currency: { type: Type.STRING },
                security_verification: {
                  type: Type.OBJECT,
                  properties: {
                    mfa_required: { type: Type.BOOLEAN },
                    kyc_status: { type: Type.STRING },
                    compliance_limit_check: { type: Type.STRING },
                    max_limit_usd: { type: Type.NUMBER }
                  }
                },
                allocation_details: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      asset_name: { type: Type.STRING },
                      percentage: { type: Type.NUMBER }
                    }
                  }
                },
                raw_ai_rationale: { type: Type.STRING }
              }
            }
          },
          required: ["text", "suggested_action"]
        }
      }
    });

    const outputText = response.text;
    if (!outputText) {
      throw new Error("Empty response from Gemini");
    }

    const result = JSON.parse(outputText);
    res.json(result);

  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      error: "Failed to generate AI advice",
      details: error.message,
      fallback: true
    });
  }
});

// Specific endpoint for quick portfolio analysis and rebalance suggestion
app.post("/api/advisor/rebalance", async (req, res) => {
  const { currentAllocation, targetRisk, userContext } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    return handleRebalanceFallback(req, res);
  }

  try {
    const prompt = `Analyze the current portfolio allocation and recommend changes to meet a '${targetRisk}' risk profile.
Current allocation: ${JSON.stringify(currentAllocation)}
Balance: $${userContext?.balance ?? "12,450.00"}
Safe-to-Invest Pool: $${userContext?.safeToInvest ?? "4,250.00"}

Create a rebalance plan. You MUST output a secure JSON structure in this format:
{
  "analysis": "Brief text explaining the market condition and why this shift makes sense.",
  "recommended_allocation": [
    {"asset_name": "Cash", "percentage": number},
    {"asset_name": "S&P 500 Index", "percentage": number},
    {"asset_name": "Clean Energy ESG", "percentage": number},
    {"asset_name": "Emerging Tech", "percentage": number},
    {"asset_name": "Crypto Assets", "percentage": number}
  ],
  "guardrail_payload": {
    "transaction_id": "TXN_REBAL_" + Math.random().toString(36).substring(7).toUpperCase(),
    "timestamp": "${new Date().toISOString()}",
    "service": "PORTFOLIO_REBALANCE",
    "sender_account": "ACT_WEALTH_4422",
    "recipient_account": "ACT_WEALTH_4422",
    "amount": ${userContext?.safeToInvest ?? 4250},
    "currency": "USD",
    "security_verification": {
      "mfa_required": true,
      "kyc_status": "VERIFIED",
      "compliance_limit_check": "PASSED",
      "max_limit_usd": 10000
    },
    "allocation_details": [ ... ],
    "raw_ai_rationale": "Rebalancing portfolio to achieve a ${targetRisk} asset allocation"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);

  } catch (error: any) {
    console.error("Gemini portfolio rebalance error:", error);
    res.status(500).json({ error: "Failed to generate rebalance suggestion", details: error.message });
  }
});

// Fallback handlers for when the API key is not set
function handleFallbackSimulation(req: any, res: any) {
  const { messages, persona } = req.body;
  const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || "";

  let text = "Hello! I am Aura, your Intelligent Wealth Companion. I monitor your Flink transaction stream, check Scikit-Learn cash-flow forecasts, and provide secure investment advice. How can I assist you today?";
  
  if (persona === "Guardian") {
    text = "Reassuring greetings. I am Aura operating under your 'The Guardian' persona. I have configured your safety buffers and will guide you to preserve and steadily grow your wealth safely. How can I protect your capital today?";
  } else if (persona === "Accelerator") {
    text = "Market-speed greetings! I am Aura under your 'The Accelerator' persona. Energetic growth parameters are engaged. S&P 500, Emerging Tech, and Crypto assets are monitored. What high-growth opportunity are we hunting today?";
  } else if (persona === "Coach") {
    text = "Hi there! I am Aura as your financial 'Coach'. Let's build healthy habits, track our upcoming utility bills, and save step-by-step together! What simple question or goal can I assist you with today?";
  }

  let action = "NONE";
  let payload = null;

  if (lastMessage.includes("sweep") || lastMessage.includes("spare change") || lastMessage.includes("change")) {
    if (persona === "Guardian") {
      text = "As 'The Guardian', I've calculated a safe surplus of $340.00. Our Scikit-Learn model guarantees this sweep won't touch PGE bills ($120.00). I've generated a secure payload to transfer this surplus to your low-risk capital-preservation portfolio. Shall we dispatch?";
    } else if (persona === "Accelerator") {
      text = "Growth potential detected! We've unlocked $340.00 of idle cash surplus. Let's sweep this immediately to capture emerging market trends and fuel our aggressive wealth acceleration strategy. I've prepared the transaction payload!";
    } else {
      text = "Fantastic job! We've successfully built up $340.00 in micro-savings round-ups this month. That's a huge step for your habit-building! Let's sweep this into your ETF portfolio to keep your saving streak going!";
    }
    action = "ACH_SWEEP";
    payload = {
      transaction_id: "TXN_AURA_SWEEP_" + Math.random().toString(36).substring(4, 9).toUpperCase(),
      timestamp: new Date().toISOString(),
      service: "ACH_SWEEP",
      sender_account: "ACT_DEBIT_9901",
      recipient_account: "ACT_WEALTH_4422",
      amount: 340.0,
      currency: "USD",
      security_verification: {
        mfa_required: true,
        kyc_status: "VERIFIED",
        compliance_limit_check: "PASSED",
        max_limit_usd: 10000
      },
      raw_ai_rationale: `Automated spare-change sweep recommendation matching ${persona || "Coach"} persona guidelines and Scikit-Learn bills safety validation.`
    };
  } else if (lastMessage.includes("rebalance") || lastMessage.includes("portfolio") || lastMessage.includes("risk")) {
    if (persona === "Guardian") {
      text = "To guarantee capital preservation, I recommend adjusting allocation to 50% cash reserves, 35% S&P 500 index, and 15% ESG clean-yield assets. I have generated the secure, core-decoupled execution payload.";
      action = "PORTFOLIO_REBALANCE";
      payload = {
        transaction_id: "TXN_AURA_REBAL_" + Math.random().toString(36).substring(4, 9).toUpperCase(),
        timestamp: new Date().toISOString(),
        service: "PORTFOLIO_REBALANCE",
        sender_account: "ACT_WEALTH_4422",
        recipient_account: "ACT_WEALTH_4422",
        amount: 4250.0,
        currency: "USD",
        security_verification: {
          mfa_required: true,
          kyc_status: "VERIFIED",
          compliance_limit_check: "PASSED",
          max_limit_usd: 10000
        },
        allocation_details: [
          { asset_name: "Cash", percentage: 50 },
          { asset_name: "S&P 500 Index", percentage: 35 },
          { asset_name: "Clean Energy ESG", percentage: 15 },
          { asset_name: "Emerging Tech", percentage: 0 },
          { asset_name: "Crypto Assets", percentage: 0 }
        ],
        raw_ai_rationale: "Rebalancing asset allocation to 50% cash and 35% S&P 500 for capital protection and risk avoidance."
      };
    } else if (persona === "Accelerator") {
      text = "Let's capture high-growth momentum! I recommend a high-impact rebalance: 5% Cash, 40% S&P 500, 20% Clean ESG, 25% Emerging Tech, and 10% Crypto. Secure transaction payload ready.";
      action = "PORTFOLIO_REBALANCE";
      payload = {
        transaction_id: "TXN_AURA_REBAL_" + Math.random().toString(36).substring(4, 9).toUpperCase(),
        timestamp: new Date().toISOString(),
        service: "PORTFOLIO_REBALANCE",
        sender_account: "ACT_WEALTH_4422",
        recipient_account: "ACT_WEALTH_4422",
        amount: 4250.0,
        currency: "USD",
        security_verification: {
          mfa_required: true,
          kyc_status: "VERIFIED",
          compliance_limit_check: "PASSED",
          max_limit_usd: 10000
        },
        allocation_details: [
          { asset_name: "Cash", percentage: 5 },
          { asset_name: "S&P 500 Index", percentage: 40 },
          { asset_name: "Clean Energy ESG", percentage: 20 },
          { asset_name: "Emerging Tech", percentage: 25 },
          { asset_name: "Crypto Assets", percentage: 10 }
        ],
        raw_ai_rationale: "Optimizing for aggressive growth to outperform indices, positioning 35% of assets in tech and digital trend sectors."
      };
    } else {
      text = "To keep your portfolio well-balanced and simple, let's target our core template: 20% Cash, 55% S&P 500 Index, 15% Clean ESG, 8% Tech, and 2% Crypto. Ready to set up your core-decoupled rebalance payload?";
      action = "PORTFOLIO_REBALANCE";
      payload = {
        transaction_id: "TXN_AURA_REBAL_" + Math.random().toString(36).substring(4, 9).toUpperCase(),
        timestamp: new Date().toISOString(),
        service: "PORTFOLIO_REBALANCE",
        sender_account: "ACT_WEALTH_4422",
        recipient_account: "ACT_WEALTH_4422",
        amount: 4250.0,
        currency: "USD",
        security_verification: {
          mfa_required: true,
          kyc_status: "VERIFIED",
          compliance_limit_check: "PASSED",
          max_limit_usd: 10000
        },
        allocation_details: [
          { asset_name: "Cash", percentage: 20 },
          { asset_name: "S&P 500 Index", percentage: 55 },
          { asset_name: "Clean Energy ESG", percentage: 15 },
          { asset_name: "Emerging Tech", percentage: 8 },
          { asset_name: "Crypto Assets", percentage: 2 }
        ],
        raw_ai_rationale: "Rebalancing allocation to target standard balanced growth and learn the ropes of index-tracking."
      };
    }
  } else if (lastMessage.includes("bill") || lastMessage.includes("seasonal") || lastMessage.includes("upcoming")) {
    text = "According to our Scikit-Learn Predictive Cash Engine, you have an upcoming PGE Utility Bill of $120.00 due on July 14th, and an anticipated seasonal subscription renewal of $60.00. Total predicted outflow is $1,280.00. This is pre-blocked from your Safe-to-Invest pool to avoid accidental overdrafts.";
  }

  res.json({
    text,
    suggested_action: action,
    payload
  });
}

function handleRebalanceFallback(req: any, res: any) {
  const { targetRisk } = req.body;
  let recommended_allocation = [];

  if (targetRisk === "Conservative") {
    recommended_allocation = [
      { asset_name: "Cash", percentage: 50 },
      { asset_name: "S&P 500 Index", percentage: 35 },
      { asset_name: "Clean Energy ESG", percentage: 10 },
      { asset_name: "Emerging Tech", percentage: 5 },
      { asset_name: "Crypto Assets", percentage: 0 }
    ];
  } else if (targetRisk === "Balanced") {
    recommended_allocation = [
      { asset_name: "Cash", percentage: 20 },
      { asset_name: "S&P 500 Index", percentage: 55 },
      { asset_name: "Clean Energy ESG", percentage: 15 },
      { asset_name: "Emerging Tech", percentage: 8 },
      { asset_name: "Crypto Assets", percentage: 2 }
    ];
  } else {
    // Aggressive
    recommended_allocation = [
      { asset_name: "Cash", percentage: 5 },
      { asset_name: "S&P 500 Index", percentage: 40 },
      { asset_name: "Clean Energy ESG", percentage: 20 },
      { asset_name: "Emerging Tech", percentage: 25 },
      { asset_name: "Crypto Assets", percentage: 10 }
    ];
  }

  res.json({
    analysis: `Fallback local calculation: Shifting portfolio asset allocation to optimize performance for a standard ${targetRisk} growth strategy.`,
    recommended_allocation,
    guardrail_payload: {
      transaction_id: "TXN_REBAL_" + Math.random().toString(36).substring(4, 9).toUpperCase(),
      timestamp: new Date().toISOString(),
      service: "PORTFOLIO_REBALANCE",
      sender_account: "ACT_WEALTH_4422",
      recipient_account: "ACT_WEALTH_4422",
      amount: 4250.0,
      currency: "USD",
      security_verification: {
        mfa_required: true,
        kyc_status: "VERIFIED",
        compliance_limit_check: "PASSED",
        max_limit_usd: 10000
      },
      allocation_details: recommended_allocation,
      raw_ai_rationale: `Portfolio rebalancing to align precisely with ${targetRisk} risk tolerances.`
    }
  });
}


// ----------------------------------------------------
// VITE OR STATIC SERVING
// ----------------------------------------------------

async function setupServer() {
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
