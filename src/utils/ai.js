import { getAdminSettings, deductTokens, saveTransaction } from "./storage";
import { genId } from "./format";

// Token costs per AI action
const TOKEN_COSTS = {
  ai_coach: 2,
  nervous_coach: 5,
  route_generator: 8,
  assessment_debrief: 10,
};

export async function callClaude({ userId, feature, model, maxTokens, system, messages }) {
  const settings = await getAdminSettings();
  if (!settings.apiKey) {
    return { error: "AI features not configured. Admin must set the API key in Settings." };
  }

  const cost = TOKEN_COSTS[feature] || 2;
  const deducted = await deductTokens(userId, cost);
  if (deducted) window.dispatchEvent(new Event("dt-balance-update"));
  if (!deducted) {
    return { error: `Insufficient tokens. This action costs ${cost} tokens. Purchase more tokens to continue.` };
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": settings.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: model || "claude-sonnet-4-20250514",
        max_tokens: maxTokens || 2000,
        system,
        messages,
      }),
    });

    const data = await res.json();

    // Log transaction
    await saveTransaction({
      id: genId(),
      userId,
      feature,
      tokensCost: cost,
      timestamp: new Date().toISOString(),
      success: !!data.content,
    });

    if (data.content?.[0]) {
      return { text: data.content[0].text };
    } else if (data.error) {
      // Refund on API error
      const { addTokens } = await import("./storage");
      await addTokens(userId, cost);
      return { error: `API Error: ${data.error.message}` };
    }
    return { error: "Unknown API response" };
  } catch (err) {
    // Refund on network error
    const { addTokens } = await import("./storage");
    await addTokens(userId, cost);
    return { error: `Connection error: ${err.message}` };
  }
}

export function getTokenCost(feature) {
  return TOKEN_COSTS[feature] || 2;
}
