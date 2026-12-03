# CareerOS TODO

## [x] Discover — 10-question quiz
- Ask 10 quick questions one at a time, with a progress bar, covering interests, strengths, favourite subjects, and how they like to work (hands-on, creative, analytical, with people). — `shared/career.ts` QUIZ, `client/src/pages/Discover.tsx`.
- Each answer is saved to the student's profile; they can go back and change it. — persisted on every advance; Back button.
- After the quiz, suggest 3 career paths that fit, including at least one emerging career. — Gemini `career.discover` with prompt + `isDiscovery` validation; demo shows UI/UX (emerging), game design (emerging), creative tech founder.
- For each path explain WHY it fits using the student's own answers. — `why` plus `whyPoints[]` rendered as "You said …" in `PathCard.tsx`.
- For each path include the stream/course to choose after Class 10 (MPC, BiPC, MEC, CEC, HEC, diploma, etc.). — `stream.name/subjects/note` box on every card.
- Loading state while Gemini thinks; friendly error state with retry that keeps the answers. — LoadingCard with rotating steps, ErrorCard retry.

## [x] Roadmap — step-by-step plan
- When the student picks a path, generate a step-by-step roadmap: qualifications, certifications and skills. — `career.roadmap`, 4 phases, 13 milestones in demo.
- Include short-term (this month) and long-term (1–5 years) milestones. — "This month" phase + "Class 11-12 / After Class 12 / Years 1-5" phases, grouped as Short-term / Long-term.
- Show alternative career pathways. — `alternatives[]` rendered under "Other paths that could work".
- Let the student tick off milestones and show a progress tracker. — tickable rows + glowing ProgressRing and "x of y" counter.

## [x] PDF report export
- Export the generated roadmap as a PDF report. — "Export PDF report" button on Roadmap; `POST /api/reports/roadmap.pdf` streams a PDFKit A4 report (`server/report.ts`, `client/src/lib/report.ts`).
- Report covers the chosen path, why it fits (quoting answers), stream after Class 10, progress bar, every short/long-term milestone with tick marks, alternative paths, pay/growth and encouragement.
- Handles errors inline with a retry; ₹, – and ✓ render via bundled Noto Sans; filename `CareerOS-Roadmap-<name>.pdf`.

## [x] Opportunities — matched list
- Show relevant hackathons, competitions, scholarships, workshops and internships matched to the student's path, with eligibility and deadlines. — `career.opportunities`; validator requires hackathon + scholarship + internship; 8 items per path with eligibility and deadline windows/dates.
- Add an "add reminder" button for each deadline, with a reminders list and remove option. — toggle button + reminders section with delete.

## [x] My Agent — AI career agent
- Store the student's answers, chosen path and progress, and remember them across sessions (localStorage). — `client/src/lib/profile.tsx`, key `careeros.profile.v1`, cross-tab sync.
- Show a "This Week" dashboard with a personalised weekly action plan: skills to learn, a small project to build, and one opportunity to apply for. — `career.weeklyPlan`, cached for demo, refreshed when progress changes.
- Chat box where the student can ask career questions; the agent answers using the saved profile. — `career.chat` with profile block; available even before a path is chosen.
- Proactively suggest the next step after each completed milestone. — `career.nextStep` note card on Roadmap and on My Agent.
- Keep the student in control: the agent suggests, the student decides. — suggestions are optional chips; dismissible notes.

## [x] Design & platform
- Clean, friendly, mobile-first UI with a bottom navigation: Discover, Roadmap, Opportunities, My Agent. — `BottomNav.tsx`, Starlit Explorer theme.
- Simple language suitable for a 15-year-old. — persona prompt and microcopy.
- "Demo student" button that fills sample answers so judges can see the full journey instantly. — pre-generated `server/demoData.ts` for all three paths (roadmap/opportunities ~10–160 ms).
- Handle loading and error states gracefully. — every mutation has loading, error and retry paths; ErrorBoundary friendly.
- No hard-coded API keys; all recommendations use Gemini server-side. — `invokeLLM` with runtime credentials, `gemini-3.8-flash`, per-IP throttle.
- Route manifest `/manus-routes.json`; logo metadata; checkpoint pushed to origin/main.
