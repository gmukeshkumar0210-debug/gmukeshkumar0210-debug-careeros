# CareerOS

**From career confusion to career clarity** — a mobile-first career co-pilot for a student who has just finished Class 10 in India and doesn't know what to choose.

Live app: <https://careeros-8eq53ixt.manus.space>

## The problem

Every year millions of students leave Class 10 without knowing which stream to pick, which skills matter, which projects to build, which hackathons to join, or how to get a first job. "Follow your passion" is not an answer a 15-year-old can act on.

## The solution

CareerOS turns ten quick answers into a personal, step-by-step plan:

| Screen | What the student gets |
| --- | --- |
| **Welcome** | Animated hero with a typing loop of real worries, "Start my journey" and "Try demo student" (whole flow in seconds). |
| **Discover** | Ten questions, one at a time, with a progress ring and big tap targets — plus one open "in your own words" question. Results show an animated radar of six strengths and three career paths (one emerging) with a counting match %, a "why this fits you" that quotes their answers, and the stream to pick after Class 10 (MPC, BiPC, MEC, CEC, HEC, diploma…). |
| **Roadmap** | A vertical timeline for the chosen path: this month's skills, a starter project, certifications, short- and long-term (1–5 year) milestones and an alternative pathway. Every milestone is a checkbox worth XP; ticking one fires confetti, updates a glowing progress bar and a level badge, and asks the agent for the next step. "Regenerate with a focus" rebuilds the plan (projects, earn sooner, best college, deeper studies, startup). |
| **This week** | An AI career-agent dashboard: three learning tasks, one project step and one hackathon/competition to explore, each with a short reason tied to the profile. Includes a streak counter, a weekly progress ring and a motivational line; when everything is ticked the agent suggests what's next. |
| **Profile** | A shareable professional-identity summary: readiness, level, streak, completed milestones and a copyable résumé paragraph, with a privacy switch that masks the student's name and contact details. |
| **Ask agent** | A chat with bubbles, suggested question chips and a typing animation that streams the reply. The agent answers using the saved answers, chosen path and progress — it suggests, the student decides. |

Also included: light/dark toggle, bottom tab bar on mobile, side navigation on desktop, skeleton + "AI is thinking" states, friendly retry cards, and a README-style About page inside the app.

## Architecture

CareerOS is a single-page React 19 application rendered by Vite 7 and served by a small Express + tRPC backend.

```
client/src/main.tsx          React root
client/src/App.tsx           route table; every page is React.lazy + Suspense
client/src/components/
  AppShell.tsx               landmarks, skip link, navigation, health dialog
  SystemHealthDialog.tsx     live diagnostics modal
client/src/lib/
  profile.tsx                CareerStore: single reactive store for all pillars
  scoring.ts                 deterministic readiness engine
  security.ts                sanitisation, URL validation, checksums, audit log
  testSuite.ts               test manifest shown in diagnostics
shared/career.ts             quiz questions, demo answers, shared types
server/career.ts             prompts, JSON schemas, validation, timeouts
server/careerRouter.ts       tRPC endpoints + per-IP throttle
server/demoData.ts           cached demo results (generated)
```

### The CareerStore

All eight pillars — discovery answers, chosen path, roadmap milestones, weekly plan, XP/level, streak, chat history and last-active day — live in one React context provided by `ProfileProvider` in `client/src/lib/profile.tsx`. Every mutation flows through a reducer-like `update` function, and every derived value (XP, level, readiness, next action) is a pure selector in `scoring.ts`, so the same inputs always produce the same readiness score. Pages never keep their own copy of profile state; they read the store and call `update`.

## Memory and data integrity

The profile is persisted to `localStorage` under `careeros.profile.v2` inside a versioned envelope:

```json
{ "version": 3, "checksum": "…", "profile": { … } }
```

On load the store recomputes an FNV-1a checksum over the canonical JSON of the profile and compares it with the stored value. A mismatch (manual editing, corrupted storage, or a truncated write) marks the profile as **tampered**: the journey falls back to a clean state and the event is written to the security audit log, which the System Health dialog surfaces. Writes are debounced by 250 ms, so rapid checkbox clicks produce one storage write. "Reset journey" (sidebar or mobile menu) clears everything.

## Security controls

| Control | Where | What it does |
| --- | --- | --- |
| Input sanitisation | `sanitizeInput` in `security.ts` | Strips angle brackets, control characters, `javascript:`/`data:` URLs and `on*=` handlers, collapses whitespace, and caps length (2,000 chars for answers, 1,000 for chat). Applied to every free-text field before it reaches the store or the AI. |
| URL validation | `validateUrl` | Allows only `http:`/`https:` and protocol-relative URLs; used for any link rendered from data. |
| Prompt-injection detection | `detectPromptInjection` | Matches a curated pattern list ("ignore previous instructions", "system prompt", "reveal your instructions", role-play overrides…). The chat blocks the message, shows a toast, and logs a `prompt-injection` security event. |
| PII masking | `maskPII` | Redacts emails, Indian and international phone numbers, and 12–19 digit card-like numbers before text is logged or exported. |
| Storage checksums | `checksum` / `verifyChecksum` | Detects tampered or corrupted localStorage payloads. |
| Security audit log | `recordSecurityEvent` | Bounded (20-entry) in-memory + `sessionStorage` log of blocked inputs, tamper detections and storage failures. |
| XSS surface | app-wide | Zero `dangerouslySetInnerHTML`; React escapes all text. The one CSS injection point (chart theming) writes through a `<style>` element with an escaped selector. |
| Secrets | app-wide | No API keys in the bundle. AI calls run server-side using runtime credentials; the optional client-side key is read from `import.meta.env.VITE_GEMINI_API_KEY` and degrades to an offline reply when absent. |
| CSP | `client/index.html` | `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, scripts limited to self + the platform runtime, images to self/data/blob/https, frames only for the embedded video. |
| Rate limiting | `server/careerRouter.ts` | Per-IP throttle on AI endpoints. |

## Accessibility (WCAG 2.1 AA)

The shell provides a skip link to `#main-content`, a labelled banner, navigation and main landmark, and a labelled complementary sidebar. Navigation links expose `aria-current="page"`. The mobile menu button exposes `aria-expanded`/`aria-controls` and Escape closes the menu and the health dialog, restoring focus to the trigger. Progress rings and the typing indicator are `role="status"`/`aria-live="polite"` with visually hidden text. Every interactive element has a visible `:focus-visible` ring (2 px, 3 px offset). Decorative icons are `aria-hidden`; icon-only buttons carry `aria-label`s. Colour contrast targets 4.5:1 in both themes, and all animations respect `prefers-reduced-motion`.

## System Health & Security

The shield icon in the top bar (and in the mobile menu) opens a diagnostics modal that runs live checks — store availability, storage integrity, prompt-injection guard, PII masking, CSP meta tag, URL validator — plus a sandboxed injection/XSS self-test and a summary of the automated test suite. It is useful during demos to show the controls working.

## How the AI agent works

Every recommendation comes from **Gemini** (`gemini-3.8-flash`) through the platform's managed AI endpoint:

1. The client sends only the compact profile (answers, chosen path, completed milestones, next milestone).
2. `server/career.ts` builds a personalised prompt and requests **strict JSON** against a schema (paths + radar, roadmap phases + XP, weekly tasks, next step), so the UI renders structured data instead of parsing prose.
3. The server validates every field; if the answer is empty or malformed it retries once without the schema, then returns a friendly error the UI can retry.
4. No API key lives in the code — credentials come from the runtime environment (`MANUS_API_URL`, `MANUS_API_KEY`) via `server/_core/llm.ts`.

The demo student's discovery, three roadmaps and weekly plan are pre-generated into `server/demoData.ts` by `npx tsx server/scripts/warmDemo.ts`, so the demo path is instant. Live generation still runs for real students and for any uncached step.

## Design system

Midnight-aurora dark theme by default: deep navy-to-violet gradient background, glassmorphism cards (blur + thin translucent borders), cyan / violet / amber accents, Poppins display + Inter body, large rounded corners, Framer Motion page/card transitions, Recharts radar chart and canvas confetti. A light "lavender daylight" theme mirrors the same shapes.

## Performance

Routes are code-split with `React.lazy`, so the Welcome page loads roughly 170 kB of application code instead of the whole app. Vendor code is split into cacheable chunks (React, Framer Motion, Radix, icons, charts), keeping every chunk under 350 kB. Profile writes are debounced by 300 ms, sidebar progress/level/streak values are memoised, and the shell components are wrapped in `React.memo`. The store keeps O(1) lookups: completed milestones are read from a keyed record, weekly tasks and active days are checked through `Set`s, and chosen paths come from a per-discovery `Map`. Flattened milestones, progress and readiness are cached per immutable profile object in `WeakMap`s, so re-renders after a checkbox click do no repeated work. A benchmark test asserts that 1,000 readiness evaluations on distinct profiles finish in under 50 ms.

## Commands

```bash
pnpm install
pnpm dev      # development server on :3000
pnpm check    # TypeScript, zero errors
pnpm test     # Vitest: 68 tests across scoring, security, a11y and flow
pnpm build    # production build
npx tsx server/scripts/warmDemo.ts   # regenerate the demo cache with Gemini
```

## Testing

Vitest runs in two projects: client tests in **jsdom** and server tests in **node**.

| File | Tests | Covers |
| --- | --- | --- |
| `tests/scoring.test.ts` | 13 | readiness weights, next-action selection, consistency window, 1,000-evaluation benchmark |
| `tests/security.test.ts` | 31 | sanitisation, URL validation, injection patterns, PII masking, checksum stability, audit log bounds, privacy switch, name masking |
| `tests/accessibility.test.tsx` | 8 | skip link, landmarks, `aria-current`, mobile menu escape, live regions |
| `tests/ecosystem-flow.test.tsx` | 8 | profile persistence, checksum tamper detection, demo seeding, cross-pillar recalculation |
| `server/*.test.ts` | 8 | tRPC auth and platform session binding |

Add a test by creating `tests/<name>.test.ts(x)`; the config picks it up automatically.

## Quality notes

- The full journey works end to end before extras; every AI screen has loading, error and retry states.
- Language is kept simple and encouraging for a 15-year-old, with Indian streams, exams and ₹ salaries.
- Suggestions never lock the student in: paths, answers and the journey can be changed or reset at any time.
- TypeScript runs in strict mode with no `any` in application code; named constants replace magic numbers in scoring, security and persistence.
