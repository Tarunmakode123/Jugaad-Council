# Jugaad Council — *Pehle bahas, phir party.*

**Live App:** `<ADD_YOUR_CLOUD_RUN_OR_VERCEL_URL_HERE>`

Built for **PromptWars × Syntax Squad** ("The Agent Trio: AI Event Planner").

AI event planners draft plans fast, but rarely verify whether they survive real-world Indian event constraints. **Jugaad Council** pits three specialized Gemini agents against each other in up to **3 debate rounds**, backed by deterministic code validators and a **200-trial seeded disruption simulator**.

---

## The Agent Trio (`/prompts`)
1. **Sutradhar (Mastermind)** — [`prompts/sutradhar.md`](./prompts/sutradhar.md)
   Decomposes the event into `P0/P1/P2` tasks, owners, timeline anchors, and a strict brief for Workhorse.
2. **Karyakarta (Workhorse)** — [`prompts/karyakarta.md`](./prompts/karyakarta.md)
   Produces and revises the schedule, INR budget split (marked as estimates, never exceeding the user's budget cap), and operational checklist.
3. **Nuksdaar (Devil's Advocate)** — [`prompts/nuksdaar.md`](./prompts/nuksdaar.md)
   Challenges unrealistic inputs pre-planning (`input_challenge`), then runs deterministic validators + AI risk review (`plan_review`), sending specific objections back for up to 3 rounds.

---

## Key Features
- **Input Challenge**: Pre-flight stress test against an editable INR Rate Card by event type & Tier 1/2/3 city.
- **Live Council Room & Round Diff**: Watch Sutradhar, Karyakarta, and Nuksdaar debate across rounds, with a diff of budget changes, added checklist items, and resolved objections.
- **Deterministic Validators**: Hard budget cap, non-overlapping `HH:MM-HH:MM` schedule integrity, venue capacity (`"capacity not checked"` when omitted), checklist completeness, and rate-card sanity.
- **200-Trial Seeded Disruption Simulator**: Mulberry32 PRNG seeded by event metadata runs 200 weighted Indian event failure scenarios (rain, power cut, vendor delay, +15% guest surge, 10% price surge, sound permits, traffic) to compute a live **Scenario Resilience Score** and **Top 3 Weak Points**.
- **Voice & What-If**: Server-side **Sarvam AI** (`saaras:v4` codemix STT + `bulbul:v4-flash` multi-agent TTS) with automatic browser Web Speech API fallback, plus live What-If resilience sliders.

---

## Voice Setup (`SARVAM_API_KEY`, Optional)
- **Local (`.env.local`)**: Copy `.env.example` to `.env.local` and set `SARVAM_API_KEY=your_key`.
- **Google Cloud Run**: Pass `--set-env-vars GEMINI_API_KEY=...,SARVAM_API_KEY=...` (or bind from Secret Manager).
- **Vercel**: Add `SARVAM_API_KEY` under **Project Settings → Environment Variables** (Server-side only; never prefix with `NEXT_PUBLIC_`).
- If `SARVAM_API_KEY` is omitted or unreachable, the app automatically falls back to browser `SpeechRecognition` and `speechSynthesis`.

---

## Run Locally
```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (optional: falls back to labeled "Sample plan")
npm run dev
```

## Deploy to Google Cloud Run
```bash
gcloud run deploy jugaad-council \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_key_here
```

## Supabase Setup (Optional)
Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor to enable persistent plans, council logs, Realtime, and permanent `/share/[slug]` links with Row Level Security.
