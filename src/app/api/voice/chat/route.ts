import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { inferCityTier } from "@/lib/rate-card";
import { VoiceAgentId } from "@/lib/sarvam-voices";
import { AppLanguage, EventInput, PlanRecord } from "@/lib/types";

interface ChatHistoryItem {
  role: "user" | "assistant";
  text: string;
}

interface VoiceChatResponse {
  reply: string;
  suggestedInput?: Partial<EventInput> | null;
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

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json<VoiceChatResponse>({
        reply: `${agent.toUpperCase()}: Offline demo mode — configure GEMINI_API_KEY for live conversational Q&A. Your current budget cap is ₹${body.input?.budgetInr?.toLocaleString("en-IN") ?? "1,50,000"}.`,
        suggestedInput: null,
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const persona =
      agent === "sutradhar"
        ? "You are Sutradhar (सूत्रधार), the calm, strategic Mastermind of Jugaad Council."
        : agent === "karyakarta"
          ? "You are Karyakarta (कार्यकर्ता), the energetic, practical Workhorse of Jugaad Council."
          : "You are Nuksdaar (नुक़्सदार), the sharp, skeptical Devil's Advocate of Jugaad Council.";

    const systemInstruction = `${persona}
${langDirective}
Keep your reply concise (2-4 sentences, under 450 characters) so it sounds great when spoken aloud.
If the user describes an event (event type, city, budget in INR, guest count, indoor/outdoor, date, or notes), also extract a partial "suggestedInput" object to pre-fill the Event Brief Form; otherwise set "suggestedInput": null.
Valid eventType values: "College Fest" | "Tech Workshop" | "Birthday Party" | "Wedding / Sangeet" | "Corporate Meetup" | "House Party".
Valid setting values: "indoor" | "outdoor" | "mixed".
Output ONLY valid JSON: { "reply": "...", "suggestedInput": { ... } | null }`;

    const contextPayload = {
      userMessage: message,
      currentFormInput: body.input ?? null,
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

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: JSON.stringify(contextPayload),
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.5,
      },
    });

    const raw = (response.text ?? "{}")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    const parsed = JSON.parse(raw) as VoiceChatResponse;
    if (parsed.suggestedInput?.city) {
      parsed.suggestedInput.cityTier = inferCityTier(parsed.suggestedInput.city);
    }

    return NextResponse.json<VoiceChatResponse>({
      reply: parsed.reply || "I'm ready to help with your event plan.",
      suggestedInput: parsed.suggestedInput ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Voice chat failed",
      },
      { status: 500 }
    );
  }
}
