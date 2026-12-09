import { NextRequest, NextResponse } from "next/server";
import {
  resolveSarvamSpeaker,
  SarvamLanguageCode,
  VoiceAgentId,
} from "@/lib/sarvam-voices";

const SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech";
const MAX_TEXT_CHARS = 2500;
const VALID_LANGUAGES = new Set<SarvamLanguageCode>(["en-IN", "hi-IN"]);
const VALID_AGENTS = new Set<VoiceAgentId>(["sutradhar", "karyakarta", "nuksdaar"]);

export async function POST(req: NextRequest) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "SARVAM_API_KEY is not configured on the server.",
        fallback: true,
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as {
      text?: string;
      languageCode?: string;
      agent?: string;
    };

    const text = (body.text ?? "").trim();
    if (!text) {
      return NextResponse.json({ error: "Text is required." }, { status: 400 });
    }
    if (text.length > MAX_TEXT_CHARS) {
      return NextResponse.json(
        { error: `Text exceeds Sarvam's ${MAX_TEXT_CHARS}-character REST limit.` },
        { status: 400 }
      );
    }

    const languageCode: SarvamLanguageCode = VALID_LANGUAGES.has(
      body.languageCode as SarvamLanguageCode
    )
      ? (body.languageCode as SarvamLanguageCode)
      : "en-IN";

    const agent: VoiceAgentId = VALID_AGENTS.has(body.agent as VoiceAgentId)
      ? (body.agent as VoiceAgentId)
      : "sutradhar";

    const speaker = resolveSarvamSpeaker(agent, languageCode);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch(SARVAM_TTS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify({
          text,
          language_code: languageCode,
          model: "bulbul:v4-flash",
          speaker,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        return NextResponse.json(
          {
            error: `Sarvam TTS failed (${res.status}).`,
            detail: errText.slice(0, 200),
            fallback: true,
          },
          { status: 502 }
        );
      }

      const data = (await res.json()) as { audios?: string[] };
      const audioBase64 = data.audios?.[0];
      if (!audioBase64) {
        return NextResponse.json(
          { error: "Sarvam TTS returned no audio.", fallback: true },
          { status: 502 }
        );
      }

      return NextResponse.json({
        audioBase64,
        mimeType: "audio/wav",
        speaker,
        engine: "sarvam-bulbul-v4-flash",
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        error: isAbort ? "Sarvam TTS request timed out." : "TTS processing error.",
        fallback: true,
      },
      { status: isAbort ? 504 : 500 }
    );
  }
}
