# CareerOS

**From career confusion to career clarity** — a mobile-first career co-pilot for a student who has just finished Class 10 in India and doesn't know what to choose.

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
| **Ask agent** | A chat with bubbles, suggested question chips and a typing animation that streams the reply. The agent answers using the saved answers, chosen path and progress — it suggests, the student decides. |

Also included: light/dark toggle, bottom tab bar on mobile, side navigation on desktop, skeleton + "AI is thinking" states, friendly retry cards, and a README-style About page inside the app.

## Memory

Answers, chosen path, roadmap progress, XP, streak, weekly plan and chat history are stored in `localStorage` (`careeros.profile.v2`), so the agent remembers the student across visits on that device. "Reset journey" (sidebar or mobile menu) clears everything.

## How the AI agent works

Every recommendation comes from **Gemini** (`gemini-3.8-flash`) through the platform's managed AI endpoint:

1. The client sends only the compact profile (answers, chosen path, completed milestones, next milestone).
2. `server/career.ts` builds a personalised prompt and requests **strict JSON** against a schema (paths + radar, roadmap phases + XP, weekly tasks, next step), so the UI renders structured data instead of parsing prose.
3. The server validates every field; if the answer is empty or malformed it retries once without the schema, then returns a friendly error the UI can retry.
4. No API key lives in the code — credentials come from the runtime environment (`MANUS_API_URL`, `MANUS_API_KEY`) via `server/_core/llm.ts`.

The demo student's discovery, three roadmaps and weekly plan are pre-generated into `server/demoData.ts` by `npx tsx server/scripts/warmDemo.ts`, so the demo path is instant. Live generation still runs for real students and for any uncached step.

## Design system

Midnight-aurora dark theme by default: deep navy-to-violet gradient background, glassmorphism cards (blur + thin translucent borders), cyan / violet / amber accents, Poppins display + Inter body, large rounded corners, Framer Motion page/card transitions, Recharts radar chart and canvas confetti. A light "lavender daylight" theme mirrors the same shapes.

## Code map

```
shared/career.ts             quiz questions, demo answers, shared types
server/career.ts             prompts, JSON schemas, validation, timeouts
server/careerRouter.ts       tRPC endpoints + per-IP throttle
server/demoData.ts           cached demo results (generated)
client/src/lib/profile.tsx   localStorage store, XP, level and streak selectors
client/src/components/       AppShell, ProgressRing, Thinking, Logo
client/src/pages/            Welcome, Discover, Roadmap, Week, Agent, About
```

## Commands

```bash
pnpm install
pnpm dev      # development server on :3000
pnpm check    # TypeScript
pnpm build    # production build
npx tsx server/scripts/warmDemo.ts   # regenerate the demo cache with Gemini
```

## Quality notes

- The full journey works end to end before extras; every AI screen has loading, error and retry states.
- Language is kept simple and encouraging for a 15-year-old, with Indian streams, exams and ₹ salaries.
- Suggestions never lock the student in: paths, answers and the journey can be changed or reset at any time.
