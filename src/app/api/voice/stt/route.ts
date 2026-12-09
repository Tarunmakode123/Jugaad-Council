import { NextRequest, NextResponse } from "next/server";

const SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text";
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB safety cap for <= 30s audio
const ALLOWED_MIME_PREFIXES = [
  "audio/webm",
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/ogg",
  "audio/aac",
  "video/webm",
];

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
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing audio file in multipart form-data." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "Recorded audio is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_AUDIO_BYTES) {
      return NextResponse.json(
        { error: "Audio file exceeds 10 MB limit." },
        { status: 413 }
      );
    }

    const rawMime = (file.type || "audio/webm").toLowerCase();
    const baseMime = rawMime.split(";")[0].trim() || "audio/webm";
    if (baseMime && !ALLOWED_MIME_PREFIXES.some((p) => baseMime.startsWith(p))) {
      return NextResponse.json(
        { error: `Unsupported audio format: ${baseMime}` },
        { status: 415 }
      );
    }

    const bytes = await file.arrayBuffer();
    const cleanBlob = new Blob([bytes], { type: baseMime });

    const upstreamForm = new FormData();
    upstreamForm.append("file", cleanBlob, file.name || "voice-brief.webm");
    upstreamForm.append("model", "saaras:v4");
    upstreamForm.append("mode", "codemix");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);

    try {
      const res = await fetch(SARVAM_STT_URL, {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
        },
        body: upstreamForm,
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        return NextResponse.json(
          {
            error: `Sarvam STT failed (${res.status}).`,
            detail: errText.slice(0, 200),
            fallback: true,
          },
          { status: 502 }
        );
      }

      const data = (await res.json()) as {
        transcript?: string;
        language_code?: string;
      };

      return NextResponse.json({
        transcript: data.transcript ?? "",
        languageCode: data.language_code ?? null,
        engine: "sarvam-saaras-v4",
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        error: isAbort ? "Sarvam STT request timed out." : "STT processing error.",
        fallback: true,
      },
      { status: isAbort ? 504 : 500 }
    );
  }
}
