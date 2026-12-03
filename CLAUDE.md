# Deszyn

- AI design platform for developers — generates brand identity (names, logos) and React design systems. [README.md](README.md) documents the current architecture with Built/Planned labels; the build plan lives in `.claude/plans/architecture-ai-engineering.md`. Keep README status labels in sync as tasks land.
- Frontend-first: the **Brand studio** chat experience is built end-to-end on mock data (see the Brand studio section); the **Design studio** and the real backend are not built yet. `apps/ai` is still a minimal scaffold (env validation + a health route).
- npm workspaces + Turborepo. npm only (`package-lock.json`), Node >= 22.

## Commands

- Dev (all workspaces): `npm run dev` — web only: `npm run dev --workspace=@deszyn/web`
- Build: `npm run build` · Types: `npm run check-types`
- Lint: `npm run lint` · Format + autofix: `npm run check` (Biome, writes in place)
- Python (`apps/ai`): `uv sync` to install, `uv run uvicorn deszyn_ai.main:app --reload --port 8001` to run dev, `uv run ruff check src/` to lint, `uv run pytest` for tests.

## Architecture

- `apps/web` — Next.js 16 App Router, React 19, Tailwind v4 CSS-first (no `tailwind.config`; design tokens live in `app/globals.css`), shadcn/ui in `components/ui`. There is no separate API gateway — Route Handlers and Server Actions in `apps/web` are the backend-for-frontend (auth, persistence, rate-limiting); `apps/server` was folded in and removed.
- `apps/ai` — Python 3.12 FastAPI service (see Commands for how to run it). Not an npm workspace; excluded from Biome and Turbo. Calls Gemini (primary) / Groq (fallback) directly for $0 LLM cost — never route these through a paid gateway.
- `packages/config` — `@deszyn/config`: shared Zod env schemas, exported as raw TS with no build step (web consumes it via `transpilePackages`).
- Python validates env at startup in `apps/ai/src/deszyn_ai/env.py`. Web schemas exist in `packages/config`, but `apps/web/lib/env.ts` is not imported by the app and the server schema still describes the removed server; startup wiring and the schema rewrite are planned backend work. Add new env vars to the schema first (packages/config for TS, `Settings` in env.py for Python), then to `.env.example` and the local environment.
- Default ports: web 3000, ai 8001.

## Brand studio (frontend — `apps/web/app/(dashboard)/project/[projectId]/`)

- The product UI is one full-bleed route with its **own** `layout.tsx` (`_components/studio-shell.tsx` → `SidebarProvider defaultOpen={false}` + an **offcanvas** `AppSidebar`). It deliberately does NOT use the dashboard's centered `AppShell`. `AppSidebar` takes optional `collapsible` / `headerTrigger` props so the studio can differ from the dashboard.
- All studio UI is route-scoped in `_components/` (chat-panel, composer, message-list, chat-message, brand-output, name-clearance, logo-output, logo-studio, style-editor, palette-engine, look-picker, icon-set-panel, brand-kit-panel, working-indicator, loading-block, next-step, download-kit-dialog, welcome-hero, grid-backdrop, voice-input, studio-provider, studio-shell).
- **State = one client store.** `_components/studio-provider.tsx` exposes `useStudio()` (built with `createContext` + a hook that throws outside its provider — the same pattern as `useSidebar` in `components/ui/sidebar.tsx`). It owns the chat messages, the staged flow (`stage`/`status`), the accumulating `brandKit`, and every action (send, choose/save name & logo, style, edit/delete/reset). Put new studio state here, not in scattered component state.
- **Mock-first contracts.** Shared types live in `apps/web/lib/contracts.ts`; mock generators (which simulate token streaming via `streamTokens`) live in `apps/web/lib/mock/`. UI renders these types, so swapping to a real API is a drop-in — keep the two in sync when adding fields. Logos are **spec-driven**: every SVG (and variation) is rendered from a `LogoSpec` by `lib/logo.ts`, the saved logo is matched by `conceptId`, and edits go through `updateLogoSpec` (re-render, never regenerate).
- **Client-side asset helpers (no backend needed):** `lib/export-svg.ts` (SVG→PNG/JPG via `<canvas>`), `lib/color.ts` (OKLCH 50–950 ramps, WCAG contrast, derived light/dark tokens), `lib/logo.ts` (LogoSpec → logo variations, favicons, app icon, OG image), `lib/icon-set.ts` (look-driven icon set + React component source), `lib/theme-export.ts` (BrandKit → shadcn Tailwind-v4 `globals.css` or plain CSS, incl. ramps + look tokens), `lib/download-kit.ts` (`kitEntries` is the single file list for both the zip and the download dialog; zips with `fflate`), plus `lib/validate-attachment.ts` and `lib/clean-transcript.ts`.
- **Shared hooks** live in `apps/web/hooks/` (e.g. `use-voice-dictation.ts` — free voice-to-text via `react-speech-recognition`; no API key, no backend). **Ambient module types** for deps that ship none live in `apps/web/types/` (e.g. `react-speech-recognition.d.ts`).

## Landing page (`app/(marketing)/page.tsx`)

- `hero.tsx` owns the split layout: announcement above, heading left, copy/actions right, original animated `HeroDemo` below. The demo's blue frame sits inside the page guides using the same `px-4 sm:px-6 lg:px-10` gutter as the heading. Keep layout adjustments separate from the existing demo sequence in `hero-demo.tsx` and navbar interactions in `navbar.tsx` unless the user explicitly requests changing those animations.
- Sections live in `components/landing/` and share `primitives.tsx` (`Section` hairline frame, numbered mono `Eyebrow`/`SectionHeading index`, two-tone `Accent` (muted white — no serif/italic accents), `Brackets`, `Reveal`, `SpotlightCard`, `LiveLogo`, `useMediaQuery`). Logos, palettes and kit assets are rendered live by `lib/logo.ts` / `lib/color.ts` — `LiveLogo` renders after mount because `renderLogo` measures text with canvas.
- **Theming:** never hard-code blues in landing components — use `brand-*` Tailwind colours / `var(--brand-*)`. `brand-theme.tsx` (`BrandThemeProvider`, `useBrandTheme`) scopes `--brand-50…950`, `--brand-cta` (the brand colour itself when white text passes 4.5:1, else `nearestPassing`; default brand is the deep blue `#0046DC`) and the display/body font vars to `[data-landing]`; `rebrand-dock.tsx` changes them live, and `globals.css` maps the `--cta-*` button tokens to them. Use `logo` (not raw `primary`) for logos on the dark page.
- Copy is deliberately honest: no fake testimonials, customer logos or prices; Design studio is "Coming soon"; `built-in-public.tsx` lists real commits (hardcoded — refresh when shipping). Every animation must fall back to its final state under `prefers-reduced-motion` (pass static values to motion `style`, never drop the prop; the hero WebGL draws one still frame).

## Authentication UI (`app/(auth)/auth/`)

- `AuthLeftPanel` is shared by sign-in, sign-up and recovery pages. `AuthBrandCanvas` is a local example preview with four palettes, four symbols and two font styles; it reuses the landing palette data, media helpers and SVG renderer. Changes to the preview do not save a brand kit or call an AI backend.
- Desktop auth uses a wider left column and a viewport-sized grid. Keep the preview inside the available height without an inner scrollbar; small-height layouts omit secondary copy. Styling uses Tailwind utilities and animation uses Framer Motion; do not add a separate CSS module for this panel.
- Palettes cycle every 4.5 seconds while visible, except during control hover/focus or reduced motion. Manual changes alone update the live announcement. There is no pause control, floating badge, testimonial or default footer.
- Sign-in/sign-up remain static forms; password recovery/reset simulate completion. Better Auth, sessions and server-side authentication are not wired yet. The existing backend plan remains incomplete.

## Conventions

- Commit directly to main; Vercel auto-deploys the web app from main.
- Biome owns JS/TS format + lint (single quotes, 100-col — see `biome.json`); `apps/web` additionally lints with `eslint-config-next`. ruff owns `apps/ai` (double quotes, 100-col). Never add Prettier or extra ESLint configs.
- Dark theme is forced (`forcedTheme="dark"`) — do not add light-mode styles or a theme toggle.
- Route-scoped components go in a `_components/` folder beside the route (see `app/(auth)/auth/_components/`); shared UI goes in `components/ui`.
- `components.json` declares custom shadcn registries (`@magicui`, `@fancy`, `@efferd`); pull their components with `npx shadcn add @magicui/<name>` etc. (registry components install into `components/ui` or a namespaced folder like `components/fancy/`). `motion` (the `motion/react` package) is installed alongside `framer-motion` because some registry components import from it.
- Extra Google fonts (Space Grotesk, Sora, Inter, Playfair Display, Instrument Serif) are loaded in `app/layout.tsx` as `--font-*` CSS vars, offered by the style editor's font picker — add new picker fonts there.
- Client-only libs (`react-speech-recognition`, `fflate`, canvas export) are used inside `'use client'` components/hooks; keep them out of server components.

## Gotchas

- No TS test suite exists yet; pytest is configured for `apps/ai` only. Don't invent a test command.
