"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  Loader2,
  MessageSquare,
  Mic,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { SarvamLanguageCode, VoiceAgentId } from "@/lib/sarvam-voices";
import { EventInput, PlanRecord } from "@/lib/types";
import {
  base64ToBlobUrl,
  pickSupportedRecorderMime,
  speakWithBrowserTtsFallback,
  startBrowserSttFallback,
} from "@/lib/voice-fallback";

interface VoiceChatDrawerProps {
  input: EventInput;
  onApplyInput: (patch: Partial<EventInput>) => void;
  plan: PlanRecord | null;
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  agent?: VoiceAgentId;
  text: string;
  audioUrl?: string | null;
  suggestedInput?: Partial<EventInput> | null;
}

const AGENTS: { id: VoiceAgentId; label: string; avatar: string }[] = [
  { id: "sutradhar", label: "Sutradhar", avatar: "/agents/sutradhar.jpg" },
  { id: "karyakarta", label: "Karyakarta", avatar: "/agents/karyakarta.jpg" },
  { id: "nuksdaar", label: "Nuksdaar", avatar: "/agents/nuksdaar.jpg" },
];

export function VoiceChatDrawer({
  input,
  onApplyInput,
  plan,
}: VoiceChatDrawerProps) {
  const { language } = useLanguage();
  const ttsLang: SarvamLanguageCode = language === "hi" ? "hi-IN" : "en-IN";

  const [open, setOpen] = useState(false);
  const [agent, setAgent] = useState<VoiceAgentId>("sutradhar");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [textInput, setTextInput] = useState("");
  const [sending, setSending] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recording, setRecording] = useState(false);
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      agent: "sutradhar",
      text: "Namaste! Ask me anything about your event budget, risks, or tap the mic and speak in English, Hinglish, or Hindi.",
    },
  ]);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const vadRafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopVad = () => {
    if (vadRafRef.current !== null) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopVad();
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      audioRef.current?.pause();
    };
  }, []);

  const playAudioOrFallback = async (
    text: string,
    speakingAgent: VoiceAgentId,
    cachedUrl?: string | null
  ) => {
    audioRef.current?.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    if (cachedUrl) {
      const audio = new Audio(cachedUrl);
      audioRef.current = audio;
      await audio.play().catch(() => {});
      return;
    }

    try {
      const res = await fetch("/api/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.slice(0, 2400),
          languageCode: ttsLang,
          agent: speakingAgent,
        }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (res.ok && data.audioBase64) {
        const url = base64ToBlobUrl(data.audioBase64, data.mimeType ?? "audio/wav");
        const audio = new Audio(url);
        audioRef.current = audio;
        await audio.play();
        return;
      }
    } catch {
      // fall through
    }

    speakWithBrowserTtsFallback(text, ttsLang, () => {}, () => {});
  };

  const sendMessage = async (msgText: string) => {
    const trimmed = msgText.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setTextInput("");
    setSending(true);

    try {
      const res = await fetch("/api/voice/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          agent,
          language,
          input,
          plan,
          withAudio: autoSpeak,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        suggestedInput?: Partial<EventInput> | null;
        audioBase64?: string | null;
        mimeType?: string | null;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? "Failed to get reply");

      const replyText = data.reply ?? "Ready to help.";
      const inlineAudioUrl = data.audioBase64
        ? base64ToBlobUrl(data.audioBase64, data.mimeType ?? "audio/wav")
        : null;

      const botMsg: ChatMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        agent,
        text: replyText,
        audioUrl: inlineAudioUrl,
        suggestedInput: data.suggestedInput ?? null,
      };
      setMessages((prev) => [...prev, botMsg]);

      if (autoSpeak) {
        void playAudioOrFallback(replyText, agent, inlineAudioUrl);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          agent,
          text: err instanceof Error ? err.message : "Could not reach the Council.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleToggleMic = async () => {
    if (recording) {
      stopVad();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      startBrowserSttFallback(
        ttsLang,
        (tr) => void sendMessage(tr),
        () => {},
        () => setRecording(false)
      );
      setRecording(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = pickSupportedRecorderMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stopVad();
        setRecording(false);
        stream.getTracks().forEach((tr) => tr.stop());
        const cleanMime = (recorder.mimeType || mimeType || "audio/webm").split(";")[0].trim();
        const blob = new Blob(chunksRef.current, { type: cleanMime });
        if (blob.size === 0) return;

        setTranscribing(true);
        const form = new FormData();
        form.append("file", blob, "chat-voice.webm");
        try {
          const res = await fetch("/api/voice/stt", { method: "POST", body: form });
          const data = (await res.json()) as { transcript?: string };
          if (res.ok && data.transcript?.trim()) {
            setTranscribing(false);
            void sendMessage(data.transcript.trim());
            return;
          }
        } catch {
          // ignore
        } finally {
          setTranscribing(false);
        }
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setRecording(true);

      // Auto-silence detection (VAD): stops automatically after ~1.2s of silence once speech starts
      try {
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        src.connect(analyser);
        const dataArr = new Uint8Array(analyser.frequencyBinCount);

        let heardSpeech = false;
        let silenceStart = 0;
        const startedAt = performance.now();

        const tick = () => {
          if (!recorderRef.current || recorderRef.current.state !== "recording") return;
          analyser.getByteFrequencyData(dataArr);
          let sum = 0;
          for (let i = 0; i < dataArr.length; i++) sum += dataArr[i];
          const avg = sum / dataArr.length;

          const now = performance.now();
          if (avg > 14) {
            heardSpeech = true;
            silenceStart = 0;
          } else if (heardSpeech && now - startedAt > 700) {
            if (silenceStart === 0) silenceStart = now;
            if (now - silenceStart > 1200) {
              recorderRef.current.stop();
              return;
            }
          } else if (now - startedAt > 15000) {
            recorderRef.current.stop();
            return;
          }
          vadRafRef.current = requestAnimationFrame(tick);
        };
        vadRafRef.current = requestAnimationFrame(tick);
      } catch {
        // VAD optional; manual stop still works
      }
    } catch {
      setRecording(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#21164F] hover:bg-[#171039] text-[#FFAA00] font-bold px-4 py-3 text-xs sm:text-sm shadow-xl border border-[#FFAA00]/40 transition cursor-pointer"
        >
          <MessageSquare className="h-4 w-4" />
          <span>Ask the Council</span>
        </button>
      )}

      {open && (
        <div className="no-print fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-50 rounded-2xl bg-[#FFFDF4] border border-[#ECE6D2] shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
          <div className="h-1 w-full marigold-strip" />
          <div className="bg-[#171039] text-white px-4 py-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white">Ask the Council</div>
              <div className="text-[11px] text-[#F4D96A]">
                Fast Voice &amp; Text Assistant (Auto-pause mic)
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoSpeak((v) => !v)}
                className="rounded-lg bg-white/10 p-1.5 text-[#FFAA00] hover:bg-white/20"
                title={autoSpeak ? "Mute auto-voice" : "Enable auto-voice"}
              >
                {autoSpeak ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopVad();
                  audioRef.current?.pause();
                  setOpen(false);
                }}
                className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"
                aria-label="Close voice assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 bg-white border-b border-[#ECE6D2] grid grid-cols-3 gap-1.5">
            {AGENTS.map((a) => {
              const active = agent === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAgent(a.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold border transition ${
                    active
                      ? "bg-[#21164F] text-[#FFAA00] border-[#21164F]"
                      : "bg-[#FFFDF4] text-[#21164F] border-[#ECE6D2]"
                  }`}
                >
                  <Image
                    src={a.avatar}
                    alt={a.label}
                    width={20}
                    height={20}
                    className="h-5 w-5 rounded-md object-cover shrink-0"
                  />
                  <span className="truncate">{a.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#21164F] text-white"
                      : "bg-white border border-[#ECE6D2] text-[#21164F]"
                  }`}
                >
                  {m.text}
                </div>

                {m.role === "assistant" && (
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void playAudioOrFallback(
                          m.text,
                          m.agent ?? "sutradhar",
                          m.audioUrl
                        )
                      }
                      className="text-[11px] font-semibold text-[#77758A] hover:text-[#21164F] inline-flex items-center gap-1"
                    >
                      <Volume2 className="h-3 w-3 text-[#FFAA00]" /> Play
                    </button>

                    {m.suggestedInput && (
                      <button
                        type="button"
                        onClick={() => {
                          onApplyInput(m.suggestedInput!);
                          setAppliedId(m.id);
                        }}
                        className="text-[11px] font-bold text-[#21164F] bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded-md inline-flex items-center gap-1"
                      >
                        {appliedId === m.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-700" /> Applied to Form
                          </>
                        ) : (
                          "Apply to Event Brief →"
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {(transcribing || sending) && (
              <div className="flex items-center gap-2 text-xs text-[#77758A]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFAA00]" />
                {transcribing ? "Transcribing voice..." : "Replying..."}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(textInput);
            }}
            className="p-3 bg-white border-t border-[#ECE6D2] flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleToggleMic}
              className={`shrink-0 rounded-xl p-2.5 border transition ${
                recording
                  ? "bg-rose-600 text-white border-rose-700 animate-pulse"
                  : "bg-[#FFFDF4] text-[#21164F] border-[#ECE6D2] hover:border-[#FFAA00]"
              }`}
              title={recording ? "Listening (auto-stops on pause)" : "Speak to Council"}
            >
              {recording ? (
                <Square className="h-4 w-4 fill-current" />
              ) : (
                <Mic className="h-4 w-4 text-[#FFAA00]" />
              )}
            </button>

            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                recording ? "Listening... pause to send" : "Ask or describe your event..."
              }
              className="flex-1 min-w-0 rounded-xl border border-[#ECE6D2] bg-[#FFFDF4] px-3 py-2 text-xs text-[#21164F] focus:outline-none focus:border-[#21164F]"
            />

            <button
              type="submit"
              disabled={!textInput.trim() || sending}
              className="shrink-0 rounded-xl bg-[#21164F] text-[#FFAA00] p-2.5 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
