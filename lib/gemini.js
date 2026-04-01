import { GoogleGenerativeAI } from "@google/generative-ai";

const triageFallback = {
  risk: "Medium",
  condition: "General health concern",
  advice:
    "Stay hydrated, monitor symptoms for 24 hours, and avoid self-medication unless prescribed.",
  action: "Visit nearest PHC if symptoms persist or worsen.",
  phc_query: "primary health centre",
};

function getModel() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
}

function parseStrictJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      return null;
    }
  }
}

export async function analyzeSymptoms({ symptoms, language = "en" }) {
  const model = getModel();
  if (!model || !symptoms?.trim()) return triageFallback;

  const langInstruction =
    language === "hi"
      ? "Return condition, advice, and action in simple Hindi."
      : "Return condition, advice, and action in clear English.";

  const prompt = `
You are a medical triage assistant for rural primary care.
Given user symptoms, return only strict JSON with no markdown:
{
  "risk": "Low | Medium | Emergency",
  "condition": "possible condition",
  "advice": "1-2 lines practical advice",
  "action": "what to do next now",
  "phc_query": "search keyword for PHC"
}
${langInstruction}
Symptoms: ${symptoms}
`;

  try {
    const response = await model.generateContent(prompt);
    const text = response.response.text();
    const parsed = parseStrictJson(text);
    if (!parsed) return triageFallback;
    return {
      ...triageFallback,
      ...parsed,
      risk: ["Low", "Medium", "Emergency"].includes(parsed.risk)
        ? parsed.risk
        : triageFallback.risk,
    };
  } catch {
    return triageFallback;
  }
}

export { triageFallback };
