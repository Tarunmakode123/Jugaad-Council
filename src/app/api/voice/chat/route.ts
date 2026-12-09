import { NextRequest, NextResponse } from "next/server";
import {
  GeminiRateLimitError,
  generateGeminiWithFailover,
  getGeminiApiKeys,
  isQuotaOrRateError,
} from "@/lib/gemini-client";
import { inferCityTier } from "@/lib/rate-card";
import {
  resolveSarvamSpeaker,
  SarvamLanguageCode,
  VoiceAgentId,
} from "@/lib/sarvam-voices";
import { AppLanguage, EventInput, PlanRecord } from "@/lib/types";

interface ChatHistoryItem {
  role: "user" | "assistant";
  text: string;
}

interface VoiceChatResponse {
  reply: string;
  suggestedInput?: Partial<EventInput> | null;
  audioBase64?: string | null;
  mimeType?: string | null;
}

async function synthesizeSarvamAudio(
  text: string,
  language: AppLanguage | undefined,
  agent: VoiceAgentId
): Promise<string | null> {
  const sarvamKey = process.env.SARVAM_API_KEY;
  if (!sarvamKey || !text.trim()) return null;

  const languageCode: SarvamLanguageCode = language === "hi" ? "hi-IN" : "en-IN";
  const speaker = resolveSarvamSpeaker(agent, languageCode);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": sarvamKey,
      },
      body: JSON.stringify({
        text: text.slice(0, 2400),
        language_code: languageCode,
        model: "bulbul:v4-flash",
        speaker,
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { audios?: string[] };
    return data.audios?.[0] ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string;
      agent?: VoiceAgentId;
      language?: AppLanguage;
      input?: EventInput;
      plan?: PlanRecord | null;
      history?: ChatHistoryItem[];
      withAudio?: boolean;
    };

    const message = (body.message ?? "").trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const agent: VoiceAgentId =
      body.agent === "karyakarta" || body.agent === "nuksdaar"
        ? body.agent
        : "sutradhar";

    const langDirective =
      body.language === "hi"
        ? "Reply in clear Hindi (Devanagari script)."
        : body.language === "hinglish"
          ? "Reply in natural Indian Hinglish (Hindi + English in Latin script)."
          : "Reply in crisp, friendly Indian English.";

    if (getGeminiApiKeys().length === 0) {
      const reply = `${agent.toUpperCase()}: Offline demo mode — configure GEMINI_API_KEY for live Q&A. Your current budget cap is ₹${body.input?.budgetInr?.toLocaleString("en-IN") ?? "1,50,000"}.`;
      const audioBase64 =
        body.withAudio !== false
          ? await synthesizeSarvamAudio(reply, body.language, agent)
          : null;
      return NextResponse.json<VoiceChatResponse>({
        reply,
        suggestedInput: null,
        audioBase64,
        mimeType: audioBase64 ? "audio/wav" : null,
      });
    }

    const persona =
      agent === "sutradhar"
        ? "You are Sutradhar (सूत्रधार), the calm, strategic Mastermind of Jugaad Council."
        : agent === "karyakarta"
          ? "You are Karyakarta (कार्यकर्ता), the energetic, practical Workhorse of Jugaad Council."
          : "You are Nuksdaar (नुक़्सदार), the sharp, skeptical Devil's Advocate of Jugaad Council.";

    const systemInstruction = `${persona}
${langDirective}
Keep your reply concise (1-3 sentences, under 320 characters) so it speaks fast and naturally.
Do NOT bring up a city, budget, or event unless the user mentioned it or a planSummary is present (currentFormInput may just be unedited form defaults).
If the user describes an event (event type, city, budget in INR, guest count, indoor/outdoor, date, or notes), extract a partial "suggestedInput" object to pre-fill the Event Brief Form; otherwise set "suggestedInput": null.
Valid eventType values: "College Fest" | "Tech Workshop" | "Birthday Party" | "Wedding / Sangeet" | "Corporate Meetup" | "House Party".
Valid setting values: "indoor" | "outdoor" | "mixed".
Output ONLY valid JSON: { "reply": "...", "suggestedInput": { ... } | null }`;

    const contextPayload = {
      userMessage: message,
      currentFormInput:
        body.input && body.input.city?.trim() ? body.input : null,
      planSummary: body.plan
        ? {
            status: body.plan.status,
            budgetTotal: body.plan.finalPlan.budget.total,
            score: body.plan.simulation.score,
            topWeakPoints: body.plan.simulation.topWeakPoints.map((w) => w.label),
            openObjections: body.plan.finalReview.objections.map((o) => o.issue),
          }
        : null,
      recentHistory: (body.history ?? []).slice(-4),
    };

    const rawText = await generateGeminiWithFailover({
      model: "gemini-2.5-flash",
      contents: JSON.stringify(contextPayload),
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.4,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as VoiceChatResponse;
    if (parsed.suggestedInput?.city) {
      parsed.suggestedInput.cityTier = inferCityTier(parsed.suggestedInput.city);
    }

    const reply = parsed.reply || "I'm ready to help with your event plan.";
    const audioBase64 =
      body.withAudio !== false
        ? await synthesizeSarvamAudio(reply, body.language, agent)
        : null;

    return NextResponse.json<VoiceChatResponse>({
      reply,
      suggestedInput: parsed.suggestedInput ?? null,
      audioBase64,
      mimeType: audioBase64 ? "audio/wav" : null,
    });
  } catch (err) {
    const isRateLimit =
      err instanceof GeminiRateLimitError || isQuotaOrRateError(err);
    return NextResponse.json(
      {
        error: isRateLimit
          ? "Gemini AI rate limit exceeded. Please wait ~30 seconds before sending another message."
          : err instanceof Error
            ? err.message
            : "Voice chat failed",
      },
      { status: isRateLimit ? 429 : 500 }
    );
  }
}
