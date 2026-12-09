export type VoiceAgentId = "sutradhar" | "karyakarta" | "nuksdaar";
export type SarvamLanguageCode = "en-IN" | "hi-IN";

export interface AgentVoiceProfile {
  label: string;
  tone: string;
  speakers: Record<SarvamLanguageCode, string>;
}

/**
 * Verified Bulbul v4 Flash speaker IDs from Sarvam AI's official voice catalogue.
 * Note: Speaker IDs can also be overridden via SARVAM_SPEAKER_* env vars on the server.
 */
export const SARVAM_VOICE_MAP: Record<VoiceAgentId, AgentVoiceProfile> = {
  sutradhar: {
    label: "Sutradhar",
    tone: "Calm & authoritative",
    speakers: {
      "en-IN": "ishita_hi_devotional",
      "hi-IN": "ishita_hi_devotional",
    },
  },
  karyakarta: {
    label: "Karyakarta",
    tone: "Energetic & practical",
    speakers: {
      "en-IN": "simran_en_customer",
      "hi-IN": "kavya_hi_conversational",
    },
  },
  nuksdaar: {
    label: "Nuksdaar",
    tone: "Firm & skeptical",
    speakers: {
      "en-IN": "shubh_enhi_ads",
      "hi-IN": "shubh_enhi_ads",
    },
  },
};

export function resolveSarvamSpeaker(
  agent: VoiceAgentId,
  languageCode: SarvamLanguageCode
): string {
  return SARVAM_VOICE_MAP[agent]?.speakers[languageCode] ?? "shubh_enhi_ads";
}

/**
 * Splits long text into chunks under Sarvam's 2,500-character REST limit
 * while preserving sentence boundaries wherever possible.
 */
export function splitTextIntoChunks(text: string, maxChars = 2400): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?।])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = "";
      }
      for (let i = 0; i < sentence.length; i += maxChars) {
        chunks.push(sentence.slice(i, i + maxChars).trim());
      }
      continue;
    }

    if (current.length + sentence.length + 1 > maxChars) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }

  if (current.trim()) chunks.push(current.trim());
  return chunks;
}
