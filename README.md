# Jugaad Council — *Pehle bahas, phir party.*

**Live App:** https://jugaadcouncil.vercel.app  
**Repository:** https://github.com/Tarunmakode123/Jugaad-Council  

Built for **PromptWars × Syntax Squad** (*The Agent Trio: AI Event Planner*).

AI event planners generate plans quickly, but rarely verify whether they survive real-world Indian constraints. **Jugaad Council** pits three specialized AI agents against each other in up to **3 debate rounds**, enforced by deterministic code validators and stress-tested against **200 seeded disruption trials**.

---

## The Agent Trio & Key Prompts (`/prompts`)
1. **Sutradhar (सूत्रधार) — Mastermind** ([`prompts/sutradhar.md`](./prompts/sutradhar.md))
   - Breaks the event into `P0/P1/P2` tasks, owners, non-overlapping timeline anchors, and a strict brief for Workhorse.
   - *Key Prompt Rule*: Enforces the user's INR budget cap, >= 10% contingency target, and addresses every Nuksdaar objection in Round 2+.
2. **Karyakarta (कार्यकर्ता) — Workhorse** ([`prompts/karyakarta.md`](./prompts/karyakarta.md))
   - Produces and revises the sequential schedule (`HH:MM-HH:MM`), INR budget split (marked `is_estimate: true`), and operational checklist.
   - *Key Prompt Rule*: Never exceeds `budgetInr`, enforces >= 10 min transition buffers, and adds weather/DG/safety backups for outdoor or large events.
3. **Nuksdaar (नुक़्सदार) — Devil's Advocate** ([`prompts/nuksdaar.md`](./prompts/nuksdaar.md))
   - Challenges unrealistic inputs pre-planning (`input_challenge`), then runs deterministic validators + AI risk review (`plan_review`), sending specific objections back for up to 3 rounds.
   - *Key Prompt Rule*: Must reject if any deterministic validator fails (`Budget Cap`, `Schedule Integrity`, `Venue Capacity`, `Checklist Completeness`, `Rate Card Sanity`).

> Judges can inspect and copy all three live prompts directly inside the app via the **Prompts** button in the navigation bar (`/api/prompts`).

---

## Key Features
- **Input Challenge & Editable INR Rate Card**: Pre-flight stress test against customizable INR benchmarks by event type and Tier 1/2/3 city.
- **Interactive 3-Seat Council Room**: Live per-agent NDJSON streaming (`Sutradhar → Karyakarta → Nuksdaar`), clickable agent spotlight filtering, **Agent Activity Timeline**, and **Revision History & Round Diff**.
- **Deterministic Code Validators**: Zero-tolerance INR budget cap, non-overlapping `HH:MM-HH:MM` schedule integrity, venue capacity check (`"capacity not checked"` when omitted), setting-aware checklist completeness, and rate-card sanity.
- **200-Trial Seeded Disruption Simulator**: Mulberry32 PRNG seeded by event metadata runs 200 weighted Indian event failure scenarios (rain, power cut, vendor delay, +15% guest surge, 10% price surge, sound permits, traffic) to compute a live **Survival Score**, **Top 3 Vulnerabilities**, and interactive **What-If** stress-test sliders.
- **Sarvam AI Voice & "Ask the Council" Voice Chatbot**:
  - **Voice Brief STT** (`POST /api/voice/stt` → Sarvam `saaras:v4` in `codemix` mode) with MediaRecorder 30s limit & browser `SpeechRecognition` fallback.
  - **Hear Debate TTS** (`POST /api/voice/tts` → Sarvam `bulbul:v4-flash`) with 3 distinct agent voices, 2,500-char sentence chunking, audio caching, Play/Pause/Resume/Stop/Replay, and browser `speechSynthesis` fallback.
  - **Ask the Council Chatbot** (`POST /api/voice/chat` with auto-silence VAD and single-hop inline TTS) for English/Hinglish/Hindi voice Q&A and 1-tap form autofill.
- **Multi-Language, Dark Mode & Mobile-First**: Full **English / Hinglish / हिंदी** switcher, **Light / Midnight Indigo Dark Mode**, clickable **Events We Plan** presets, custom triad crest logo/favicon, and mobile navigation drawer.
- **Supabase Persistence & Exports**: Saves plans to PostgreSQL (`public.plans` with Row Level Security) for **Saved Plans** history (`GET /api/plans`), permanent `/share/[slug]` links, **Print / PDF**, **Copy Summary**, and **Export JSON**.

---

## Architecture & API Routes
- `POST /api/challenge` — Pre-planning Nuksdaar input challenge
- `POST /api/council?stream=1` — Streaming 3-round agent debate + validators + 200-trial simulation
- `GET /api/plans` & `GET /api/plans/[id]` — Supabase Saved Plans history & shareable blueprints
- `POST /api/simulate` — Live 200-trial What-If re-simulation
- `GET /api/prompts` — Serves `/prompts/*.md` to the in-app Prompt Inspector
- `POST /api/voice/stt`, `POST /api/voice/tts`, `POST /api/voice/chat` — Sarvam AI voice pipeline

---

## Run Locally & Test
```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY (plus optional GEMINI_API_KEY_2..4 failover, SARVAM_API_KEY, and Supabase keys)
npm test   # runs Vitest unit suite (validators, 200-trial simulation, rate card, Sarvam chunking)
npm run dev
```

## Supabase Setup (Optional)
Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor to create `public.plans` and `public.council_logs` with Row Level Security and Realtime enabled.

## Deploy to Vercel or Google Cloud Run
- **Vercel**: Import the repo and set `GEMINI_API_KEY` (plus optional `GEMINI_API_KEY_2..4`, `SARVAM_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- **Google Cloud Run** (uses included [`Dockerfile`](./Dockerfile) with `output: "standalone"` on `PORT`):
  ```bash
  gcloud run deploy jugaad-council \
    --source . \
    --region asia-south1 \
    --allow-unauthenticated \
    --set-env-vars GEMINI_API_KEY=your_key_here
  ```
