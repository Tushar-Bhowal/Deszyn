# Deszyn — AI Brand Studio for Developers

> Describe your product in one line. Get a name that's been checked for domains, trademarks and
> look-alike companies, an editable logo, an accessible colour system, and a ready-to-paste theme
> for your React app.

[Try Deszyn](https://deszyn.vercel.app)

[![Status](https://img.shields.io/badge/status-building%20auth%20%2B%20AI%20backend-blue)]()
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

---

## Status at a glance

Honest labels: **Built** works in the repo today. **Planned** is designed (see
[Architecture](#architecture)) and being built in the order listed under [Roadmap](#roadmap).

| Area | Status |
|---|---|
| Landing page (split hero, animated studio demo, live re-theming, logo and contrast labs) | **Built** |
| Auth screens with an interactive brand preview | **Built** (UI only; forms are not connected to authentication) |
| Brand studio UI: chat, names, logo studio, palette engine, kit download | **Built** (runs on mock data) |
| Client-side asset engine: SVG logos, OKLCH ramps, WCAG fixes, theme export, zip | **Built** |
| Accounts: Google, GitHub, email + password | **In progress** |
| Real AI backend: LangGraph agents, tool calls, RAG, evals, tracing | **Planned** |
| Design studio (generate full UIs from your brand) | **Coming later** |

---

## The problem

Developers can build the product but stall on the brand: what's the name, is the domain free, is it
trademarked, what does the logo look like, which colours, and how do I turn all that into a theme my
React app can use? Deszyn answers those in one session.

**What's different from logo generators:** the AI never draws pictures. It returns a small,
validated *spec* (logo type, symbol, font, colours) and Deszyn's own code renders it. Logos are
therefore editable, sharp at any size, cheap to make, and never contain garbled AI text. Every
colour pair is checked against WCAG contrast rules and fixed automatically.

---

## How it works

```
"An AI note-taking tool for developers"
        ↓
Names      12 drafted → filtered → checked (domains, USPTO, GitHub, npm, look-alike companies)
           → a critic scores them → weak ones redrafted → best 6 shown
        ↓  you save one
Logo       4 logo specs rendered in the browser → edit kind, symbol, font, colours live
        ↓  you save one
System     palettes + font pairing + look preset → contrast fixed automatically
        ↓
Download   logos, favicons, app icon, OG image, colour ramps, icon set, and a
           shadcn + Tailwind v4 globals.css — zipped in the browser
```

You stay in control: the AI proposes, you pick and save each step.

---

## Architecture

```
                    Browser — Brand studio UI
                    one store (useStudio()), renders logos from specs as SVG
                      │                                   │
     1 · get a 60s token, 3 · save          2 · brief + token  →  progress + results stream back (SSE)
                      ▼                                   ▼
  Next.js BFF (Vercel)                       FastAPI AI service (Vercel, Python)
  • Better Auth sign-in                      • verifies the token (HMAC, no DB call)
  • rate limits + daily budget (Upstash)     • runs one LangGraph step per request
  • mints the 60s HMAC token                 • stateless, holds no user data
  • saves brand kits                           │
                      │                        ├── Gemini (primary) → Groq (fallback)
                      ▼                        ├── RDAP · USPTO · GitHub · npm
  MongoDB Atlas  ◄──── read-only RAG search ───┤
  users · brand kits · company list + vectors  └── Langfuse traces
```

**One request, in order**
1. The browser asks Next.js for a 60-second signed token. Next only issues it to a signed-in user
   who is under their rate limit and under the global daily AI budget.
2. The browser sends the brief and token **straight to FastAPI**, which runs a LangGraph step, calls
   the LLM and tools, searches the company list, and streams progress back over SSE.
3. When the user saves, a Next.js Server Action writes the brand kit to MongoDB.

**Two apps, one repo**

| Path | What |
|---|---|
| `apps/web` | Next.js 16 App Router, React 19, Tailwind v4, shadcn/ui. UI **and** the backend-for-frontend (Route Handlers + Server Actions): auth, persistence, rate limits, token minting |
| `apps/ai` | Python 3.12 FastAPI service. Only does AI generation; holds no user data |
| `packages/config` | Shared Zod env schemas; web server schema and startup wiring still need the planned backend work |

---

## Key decisions (and why)

**Specs, not images.** The model returns a typed `LogoSpec`; `lib/logo.ts` renders the SVG and every
variation (icon, horizontal, stacked, mono, reversed, favicons, app icon, OG image). Edits re-render
instantly; nothing is regenerated.

**Structured output, always validated.** Every LLM response is JSON matching a schema, checked with
Pydantic. On failure: one repair attempt with the exact validation error → fall back to the second
provider → a clean error event. The UI never receives malformed data.

**Facts come from tools, not the model.** Domain availability (RDAP), US trademarks (USPTO), GitHub
and npm names are real lookups run in parallel with timeouts. Anything that can't be checked honestly
(EU trademarks, X, Instagram, LinkedIn) is shown as **"not checked"** with a search link — never
invented.

**Small LangGraph graphs, no checkpointer.** Each step (names, logos, palettes) is a stateless graph
run inside one request. The names graph has one deliberate loop — a critic sends weak names back for
a redraft, capped at two rounds. Human choices happen in the UI (you click save), so pausing graphs
with a checkpointer would only create a second source of truth. We call model SDKs directly and
avoid LangChain chains.

**Hybrid RAG for look-alike names.** ~20k companies from Wikidata (CC0) are embedded into MongoDB
Atlas. Each candidate name runs vector search (similar meaning) and fuzzy text search (similar
spelling); results are merged with Reciprocal Rank Fusion and fed to the critic.

**Evals before features.** An eval harness scores every prompt or graph change against a golden set:
schema validity, name rules, free-domain rate, diversity, a calibrated LLM-as-judge for fit, recall@k
for retrieval, WCAG pass rate, injection resistance, and p50/p95 latency. A smoke set runs in GitHub
Actions on relevant pull requests and fails below thresholds.

**The browser streams straight from FastAPI.** Next.js signs a 60-second HMAC token after the auth
and rate-limit checks; FastAPI verifies it without a database call. No proxy hop, so the only wait a
user feels is the model itself. SSE instead of WebSockets: one-way updates over plain HTTP that work
on serverless hosting.

**$0, on purpose.** Vercel Hobby, MongoDB Atlas M0, Upstash Redis, Gemini and Groq free tiers,
Langfuse free tier, Hugging Face Hub, GitHub Actions. Gemini and Groq are called directly (no paid
gateway). Per-user limits and a global daily budget protect the free AI quota.

**What we deliberately left out:** fine-tuning (prompting isn't maxed out yet — evals will say when),
multi-agent systems, a separate vector database, self-hosted models, WebSockets, a separate API
gateway, and AI image generation for logos. Each would add cost or moving parts without a measured
gain.

---

## Tech stack

| Layer | Tool | Why | Status |
|---|---|---|---|
| UI | Next.js 16, React 19, TypeScript | App Router pages + server code in one app; Vercel hosting | Built |
| Styling | Tailwind v4 (CSS-first), shadcn/ui, motion | Design tokens in `globals.css`; owned components | Built |
| Studio state | React context (`useStudio()`) | One store for one screen, no extra dependency | Built |
| Colour | Custom OKLCH + WCAG engine (`lib/color.ts`) | Perceptually even ramps; automatic contrast fixes | Built |
| Export | `fflate` + `<canvas>` | Zip and PNG/JPG export entirely in the browser | Built |
| Voice input | `react-speech-recognition` (browser Web Speech API) | Free dictation, no backend | Built |
| Auth | Better Auth (Google, GitHub, email + password) | Open source, users stored in our own Mongo | In progress |
| Email | Gmail SMTP via nodemailer | Verification and password reset at $0; swappable to Resend | In progress |
| Data | MongoDB Atlas | Users, brand kits, and vector + text search on one free cluster | In progress |
| Rate limits | Upstash Redis | HTTP-based counters that work across serverless instances | In progress |
| AI service | Python 3.12, FastAPI, uv, ruff, pytest | Python is where the AI tooling lives; async, typed, validated | Scaffold |
| Agents | LangGraph | Explicit state, capped retry loop, parallel tool calls, per-node streaming | Planned |
| LLMs | Gemini (primary), Groq (fallback) | Free tiers; structured JSON output; Gemini reads images and PDFs | Planned |
| Validation | Pydantic | Every model response checked before it reaches the UI | Planned |
| Retrieval | Atlas Vector Search + Atlas Search, Gemini embeddings | Hybrid search for look-alike company names | Planned |
| Evals | pytest + custom harness, datasets on Hugging Face Hub | Measured quality gates in CI | Planned |
| Tracing | Langfuse | Per-step traces with prompt version, model, latency, tokens | Planned |
| Tooling | npm workspaces, Turborepo, Biome, GitHub Actions | One repo, cached tasks, fast lint/format, CI on every PR | Built |

---

## Running locally

Requirements: Node ≥ 22, npm, Python 3.12, [uv](https://docs.astral.sh/uv/).

```bash
npm install
cp apps/web/.env.example apps/web/.env.local   # fill in values
npm run dev --workspace=@deszyn/web            # web on :3000

cd apps/ai && uv sync
uv run uvicorn deszyn_ai.main:app --reload --port 8001   # AI service on :8001
```

| Command | What |
|---|---|
| `npm run build` | Build all workspaces |
| `npm run check-types` | Type-check |
| `npm run lint` | Lint |
| `npm run check` | Biome format + autofix |
| `cd apps/ai && uv run ruff check src/` | Python lint |
| `cd apps/ai && uv run pytest` | Python tests |

FastAPI validates its environment variables on startup. The web environment schemas exist, but
startup validation is not wired into the application yet. See `apps/web/.env.example` and
`apps/ai/src/deszyn_ai/env.py`.

---

## Roadmap

Finish the decided frontend states against final mock contracts first, then replace each mock with
its backend implementation. Each step ships on its own.

1. **Frontend contracts and studio states** — final data contracts, streamed progress, honest
   unchecked results, errors, quotas, and moodboard states.
2. **Account and project UI** — complete mock-backed auth flows, sessions, dashboard, saved projects,
   and the settings dialog. The interactive auth preview is built; authentication is not connected.
3. **Accounts and persistence** — Better Auth with Google, GitHub and email + password; email
   verification and password reset; protected routes and saved projects.
4. **AI foundations** — shared contracts in Python, LLM layer with validation and fallback,
   guardrails, clearance tools, the names graph, the streaming endpoint.
5. **Evals** — golden set, metrics, LLM-as-judge calibration, CI gates.
6. **Wire the studio** — rate limits, signed tokens, real names in the UI, saved brand kits.
7. **Logos, palettes and moodboards** — spec-based logo and palette graphs; images and PDFs as
   style input.
8. **RAG and tracing** — company corpus, hybrid similarity, retrieval evals, Langfuse.
9. **Ship** — both services on Vercel, architecture decision records, published eval results.

Later: the **Design studio** — generate full, on-brand React UIs from your saved brand kit.

---

## What I learned building this

**Build the UI against mock data before connecting the backend.** The studio uses shared types and
mock data to establish what the API needs to return. Finalising those contracts and covering the
remaining frontend states comes before the backend implementation.

**Ask the AI for structure, not pictures.** A validated spec is smaller, editable, testable and
never hallucinates text. The renderer does the rest.

**Measure before adding.** Fine-tuning, multi-agent setups and checkpointers are tempting. Each one
has to earn its place by moving an eval number.

---

*Built by [Tushar Bhowal](https://www.linkedin.com/in/tushar-bhowal-32bb74205/).*
