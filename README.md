# Jugaad Council — *Pehle bahas, phir party.*

**Live App:** https://jugaadcouncil.vercel.app

Built for **PromptWars × Syntax Squad** ("The Agent Trio: AI Event Planner").

AI event planners draft plans fast, but rarely verify whether they survive real-world Indian event constraints. **Jugaad Council** pits three specialized Gemini agents against each other in up to **3 debate rounds**, backed by deterministic code validators and a **200-trial seeded disruption simulator**.

---

## The Agent Trio & Key Prompts (`/prompts`)
1. **Sutradhar (Mastermind)** — [`prompts/sutradhar.md`](./prompts/sutradhar.md)
   - *Role*: Breaks the event into `P0/P1/P2` tasks, owners, non-overlapping timeline anchors, and a strict brief for Workhorse.
   - *Key Prompt Rule*: Enforces the user's INR budget cap, >= 10% contingency target, and addresses every Nuksdaar objection in Round 2+.
2. **Karyakarta (Workhorse)** — [`prompts/karyakarta.md`](./prompts/karyakarta.md)
   - *Role*: Produces and revises the sequential schedule (`HH:MM-HH:MM`), INR budget split (marked `is_estimate: true`), and operational checklist.
   - *Key Prompt Rule*: Never exceeds `budgetInr`, enforces >= 10 min transition buffers, and adds weather/DG/safety backups for outdoor or large events.
3. **Nuksdaar (Devil's Advocate)** — [`prompts/nuksdaar.md`](./prompts/nuksdaar.md)
   - *Role*: Challenges unrealistic inputs pre-planning (`input_challenge`), then runs deterministic validators + AI risk review (`plan_review`), sending specific objections back for up to 3 rounds.
   - *Key Prompt Rule*: Must reject if any deterministic validator fails (`Budget Cap`, `Schedule Integrity`, `Venue Capacity`, `Checklist Completeness`, `Rate Card Sanity`).

---

## Key Features
- **Input Challenge**: Pre-flight stress test against an editable INR Rate Card by event type & Tier 1/2/3 city.
- **Live Council Room & Round Diff**: Watch Sutradhar, Karyakarta, and Nuksdaar debate across rounds with real-time stage streaming, Round Diffs, and an in-app **Prompts** inspector.
- **Deterministic Validators**: Hard budget cap, non-overlapping `HH:MM-HH:MM` schedule integrity, venue capacity (`"capacity not checked"` when omitted), checklist completeness, and rate-card sanity.
- **200-Trial Seeded Disruption Simulator**: Mulberry32 PRNG seeded by event metadata runs 200 weighted Indian event failure scenarios (rain, power cut, vendor delay, +15% guest surge, 10% price surge, sound permits, traffic) to compute a live **Survival Score** and **Top 3 Vulnerabilities**.
- **Voice, Multi-Language & Export**: Server-side **Sarvam AI** (`saaras:v4` codemix STT + `bulbul:v4-flash` multi-agent TTS) with browser Web Speech fallback, **English / Hinglish / हिंदी** switcher, **Light / Dark** mode, **What-If** sliders, and **Print/PDF + JSON + Supabase Share** export.

---

## Run Locally
```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (optional: falls back to labeled "Sample plan")
npm run dev
```

## Voice Setup (`SARVAM_API_KEY`, Optional)
- **Local (`.env.local`)**: Set `SARVAM_API_KEY=your_key`.
- **Google Cloud Run**: Pass `--set-env-vars GEMINI_API_KEY=...,SARVAM_API_KEY=...`.
- **Vercel**: Add `SARVAM_API_KEY` under **Project Settings → Environment Variables** (server-side only).
- If omitted or unreachable, the app falls back to browser `SpeechRecognition` and `speechSynthesis`.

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
