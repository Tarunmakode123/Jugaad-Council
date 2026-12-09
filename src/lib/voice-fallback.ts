"use client";

export function base64ToBlobUrl(base64: string, mimeType = "audio/wav"): string {
  const byteChars = atob(base64);
  const byteNums = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNums[i] = byteChars.charCodeAt(i);
  }
  const blob = new Blob([byteNums], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function pickSupportedRecorderMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/wav",
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m));
}

export function startBrowserSttFallback(
  lang: "en-IN" | "hi-IN",
  onTranscript: (text: string) => void,
  onError: (msg: string) => void,
  onEnd: () => void
): (() => void) | null {
  if (typeof window === "undefined") {
    onError("Voice recognition is only available in the browser.");
    return null;
  }

  interface SpeechRecognitionInstance {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
    onerror: ((ev: { error?: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  }

  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };

  const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!SpeechRec) {
    onError("Browser SpeechRecognition is not supported here. Please use Chrome/Edge or configure SARVAM_API_KEY.");
    return null;
  }

  const rec = new SpeechRec();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript ?? "";
    if (transcript) onTranscript(transcript);
  };
  rec.onerror = (ev) => {
    onError(
      ev.error === "not-allowed"
        ? "Microphone permission was denied."
        : "Browser SpeechRecognition failed."
    );
  };
  rec.onend = onEnd;
  rec.start();

  return () => {
    try {
      rec.stop();
    } catch {
      // ignore
    }
  };
}

export function speakWithBrowserTtsFallback(
  text: string,
  lang: "en-IN" | "hi-IN",
  onEnd: () => void,
  onError: () => void
): (() => void) | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onError();
    return null;
  }

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = 1.0;
  utter.onend = onEnd;
  utter.onerror = onError;
  window.speechSynthesis.speak(utter);

  return () => {
    window.speechSynthesis.cancel();
  };
}
