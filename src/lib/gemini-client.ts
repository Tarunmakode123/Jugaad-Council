import { GenerateContentConfig, GoogleGenAI } from "@google/genai";

export function getGeminiApiKeys(): string[] {
  const candidates: string[] = [];

  if (process.env.GEMINI_API_KEYS) {
    for (const k of process.env.GEMINI_API_KEYS.split(",")) {
      if (k.trim()) candidates.push(k.trim());
    }
  }

  for (const envName of [
    "GEMINI_API_KEY",
    "GEMINI_API_KEY_2",
    "GEMINI_API_KEY_3",
    "GEMINI_API_KEY_4",
  ]) {
    const val = process.env[envName]?.trim();
    if (val) candidates.push(val);
  }

  return [...new Set(candidates)];
}

export class GeminiRateLimitError extends Error {
  constructor(
    message = "Gemini AI rate limit exceeded on all configured API keys. Please wait ~30 seconds and try again, or try the Sample Plan."
  ) {
    super(message);
    this.name = "GeminiRateLimitError";
  }
}

export function isQuotaOrRateError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(msg);
}

export async function generateGeminiWithFailover(options: {
  model: string;
  contents: string;
  config: GenerateContentConfig;
}): Promise<string> {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) {
    throw new Error("NO_GEMINI_KEY");
  }

  let lastErr: unknown;
  for (let i = 0; i < keys.length; i++) {
    const ai = new GoogleGenAI({ apiKey: keys[i] });
    try {
      const response = await ai.models.generateContent({
        model: options.model,
        contents: options.contents,
        config: options.config,
      });
      return response.text ?? "";
    } catch (err) {
      lastErr = err;
      if (isQuotaOrRateError(err)) {
        if (i < keys.length - 1) {
          continue; // rotate to next key
        }
        throw new GeminiRateLimitError();
      }
      throw err;
    }
  }

  if (isQuotaOrRateError(lastErr)) {
    throw new GeminiRateLimitError();
  }
  throw lastErr;
}
