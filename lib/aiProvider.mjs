/**
 * Optional server-side AI provider (Gemini or OpenAI-compatible).
 * Only called when API keys are configured in server environment variables.
 */

import { validateAnalysisResult } from './schema.mjs';

function buildSystemPrompt(lang = 'en') {
  const languageDirective =
    lang === 'hi'
      ? 'Write all human-readable string fields (summary, clue, explanation, recommended_actions, uncertainties, content_type, approach, hook) in calm, simple Hindi (Devanagari script), EXCEPT "risk_level" which MUST stay one of the exact English strings below.'
      : 'Write all human-readable fields in calm, short, plain-English sentences.';

  return `You are ScamSathi, a calm, plain-language scam-checking assistant helping people (including older adults, students, job seekers, and first-time smartphone users) pause and spot warning signs.

Strict rules:
1. NEVER claim AI can prove a message or call is 100% genuine or 100% fraudulent. Use cautious, honest language.
2. Do NOT treat a single keyword alone as proof of a scam; evaluate the whole message/description.
3. No shame, blame, panic, or made-up phone numbers/legal claims.
4. ${languageDirective}
5. Return ONLY valid JSON matching this exact shape:
{
  "risk_level": "Needs caution" | "High risk signs" | "Unable to assess",
  "summary": "1-2 calm sentences explaining the overall assessment.",
  "warning_signs": [
    { "clue": "Short quote or pattern observed", "match_text": "Exact short substring from input if present", "explanation": "Plain-language explanation" }
  ],
  "recommended_actions": [
    "Safest, easiest next step first..."
  ],
  "uncertainties": [
    "What this AI check could not verify..."
  ],
  "content_type": "e.g. phone call description, bank message, job offer, investment message",
  "approach_and_hook": {
    "approach": "How the sender reached out",
    "hook": "How they try to build trust or create urgency/fear"
  }
}`;
}

export function getAiConfig() {
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const openaiKey = process.env.OPENAI_API_KEY?.trim() || '';
  const explicitProvider = (process.env.AI_PROVIDER || '').trim().toLowerCase();

  if (explicitProvider === 'gemini' && geminiKey) {
    return {
      configured: true,
      provider: 'gemini',
      apiKey: geminiKey,
      model: process.env.AI_MODEL?.trim() || 'gemini-2.5-flash',
    };
  }
  if (explicitProvider === 'openai' && openaiKey) {
    return {
      configured: true,
      provider: 'openai',
      apiKey: openaiKey,
      baseUrl: (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/$/, ''),
      model: process.env.AI_MODEL?.trim() || 'gpt-4o-mini',
    };
  }
  if (geminiKey) {
    return {
      configured: true,
      provider: 'gemini',
      apiKey: geminiKey,
      model: process.env.AI_MODEL?.trim() || 'gemini-2.5-flash',
    };
  }
  if (openaiKey) {
    return {
      configured: true,
      provider: 'openai',
      apiKey: openaiKey,
      baseUrl: (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/$/, ''),
      model: process.env.AI_MODEL?.trim() || 'gpt-4o-mini',
    };
  }

  return { configured: false, provider: null };
}

function extractJsonText(rawText) {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fenced ? fenced[1].trim() : trimmed;
}

export async function analyzeWithConfiguredAi(text, inputMode, lang = 'en') {
  const cfg = getAiConfig();
  if (!cfg.configured) {
    return null;
  }

  const systemPrompt = buildSystemPrompt(lang);
  const userPrompt = `Input type: ${inputMode === 'call' ? 'User description of a phone call or offer' : 'Pasted message'}\n\nContent to review:\n"""\n${text}\n"""`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    let rawJsonText = '';

    if (cfg.provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      });
      if (!res.ok) {
        throw new Error(`Gemini returned status ${res.status}`);
      }
      const data = await res.json();
      rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (cfg.provider === 'openai') {
      const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) {
        throw new Error(`OpenAI-compatible endpoint returned status ${res.status}`);
      }
      const data = await res.json();
      rawJsonText = data?.choices?.[0]?.message?.content || '';
    }

    const parsed = JSON.parse(extractJsonText(rawJsonText));
    const validated = validateAnalysisResult(parsed);
    if (!validated) {
      throw new Error('AI response failed schema validation');
    }

    return {
      ...validated,
      analysis_source: `ai-${cfg.provider}`,
    };
  } finally {
    clearTimeout(timeout);
  }
}
