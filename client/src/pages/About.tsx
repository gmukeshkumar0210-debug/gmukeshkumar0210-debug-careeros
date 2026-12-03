import { motion } from "framer-motion";
import {
  Bot,
  Brain,
  Compass,
  Database,
  GraduationCap,
  Heart,
  Info,
  KeyRound,
  Layers,
  Lock,
  Map,
  RotateCcw,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Link } from "wouter";

const SECTIONS = [
  {
    icon: Heart,
    title: "The problem",
    body: [
      "Every year, millions of Indian students finish Class 10 without knowing which stream to pick, which skills matter, or how to get a first job. Generic advice — “follow your passion” — doesn't help a 15-year-old decide between MPC, BiPC, MEC or a diploma.",
      "The real questions are small and specific: what should I study, what should I build this month, which hackathon is worth my weekend, and where do I even start?",
    ],
  },
  {
    icon: Compass,
    title: "The solution",
    body: [
      "CareerOS is a mobile-first career co-pilot. Ten quick questions — nine taps and one open answer — become a radar of your strengths, three career paths with a match score, and the stream to choose after Class 10.",
      "Pick a path and you get a roadmap with this month's skills, a starter project, certifications and milestones up to five years, plus XP for every step you tick. Every week the agent turns that roadmap into three learning tasks, one project step and one hackathon to explore.",
    ],
  },
];

const FLOW = [
  {
    icon: Compass,
    title: "1 · Discover",
    text: "Ten questions, one at a time. The answers become a radar chart and three paths, each with a 'why this fits you' that quotes your own words.",
  },
  {
    icon: Map,
    title: "2 · Roadmap",
    text: "A vertical timeline from this month to years 1–5. Tick milestones for XP, confetti and a level badge. Regenerate it with a different focus any time.",
  },
  {
    icon: Sparkles,
    title: "3 · This week",
    text: "Three learning tasks, one project step, one hackathon. Each has a short reason tied to your profile, and a streak that rewards showing up.",
  },
  {
    icon: Bot,
    title: "4 · Ask the agent",
    text: "A chat that already knows your answers, chosen path and progress. It suggests options — you stay in control of every decision.",
  },
];

export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[1.8rem] border border-white/10 p-6 sm:p-8"
      >
        <div className="hero-wash pointer-events-none absolute inset-0 -z-10" />
        <span className="chip">
          <Info className="h-3.5 w-3.5 text-cyan-300" /> About CareerOS
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
          From <span className="text-gradient">career confusion</span> to career clarity
        </h1>
        <p className="mt-3 max-w-xl text-[0.9rem] leading-relaxed text-soft">
          A personal career guide for students who just finished Class 10 — built to answer “what
          should I do next?” with a concrete step, not a motivational quote.
        </p>
      </motion.section>

      {SECTIONS.map(section => (
        <section key={section.title} className="glass-card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <section.icon className="h-4 w-4 text-violet-300" /> {section.title}
          </h2>
          <div className="mt-2 space-y-2 text-[0.86rem] leading-relaxed text-soft">
            {section.body.map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}

      <section className="glass-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold">
          <Layers className="h-4 w-4 text-cyan-300" /> How the journey works
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {FLOW.map(item => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
              <item.icon className="h-4 w-4 text-violet-300" />
              <p className="mt-2 font-display text-sm font-bold">{item.title}</p>
              <p className="mt-1 text-[0.78rem] leading-relaxed text-soft">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold">
          <Brain className="h-4 w-4 text-fuchsia-300" /> How the AI agent works
        </h2>
        <ol className="mt-3 space-y-3 text-[0.86rem] leading-relaxed text-soft">
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-violet-500/20 text-[0.7rem] font-bold text-violet-200">
              1
            </span>
            <span>
              Your answers, chosen path, completed milestones and current week are packed into a
              compact profile — no marks, no personal documents.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-violet-500/20 text-[0.7rem] font-bold text-violet-200">
              2
            </span>
            <span>
              The server asks <strong className="text-foreground">Gemini</strong> for strict JSON
              against a schema (paths, roadmap phases, weekly tasks), so the UI can render cleanly
              instead of parsing loose prose.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-violet-500/20 text-[0.7rem] font-bold text-violet-200">
              3
            </span>
            <span>
              Each answer is validated. If Gemini returns empty or malformed JSON, the server retries
              once without the schema, then shows a friendly retry card instead of a blank screen.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-violet-500/20 text-[0.7rem] font-bold text-violet-200">
              4
            </span>
            <span>
              Results stream in: cards reveal one by one, match scores count up, and the chat reply
              types out like a message. The agent suggests options and never makes the decision for
              you.
            </span>
          </li>
        </ol>
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300/25 bg-amber-400/10 p-3.5">
          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-[0.78rem] leading-relaxed text-amber-100/90">
            No API keys live in the code. The server reads its Gemini credentials from the runtime
            environment, so the repository can be shared safely.
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="glass-card p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <Database className="h-4 w-4 text-cyan-300" /> Memory
          </h2>
          <p className="mt-2 text-[0.84rem] leading-relaxed text-soft">
            Answers, the chosen path, roadmap progress, XP, streak, weekly plan and chat history are
            saved in <code className="rounded bg-white/10 px-1 text-[0.78rem]">localStorage</code>, so
            the agent remembers you between visits — on this device only.
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[0.78rem] text-soft">
            <RotateCcw className="h-3.5 w-3.5" /> Reset any time from the sidebar or menu.
          </p>
        </div>
        <div className="glass-card p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <Lock className="h-4 w-4 text-emerald-300" /> Privacy
          </h2>
          <p className="mt-2 text-[0.84rem] leading-relaxed text-soft">
            No accounts, no tracking pixels. Only the profile needed for a recommendation is sent to
            the AI service, and your name is optional.
          </p>
        </div>
      </section>

      <section className="glass-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold">
          <Wrench className="h-4 w-4 text-violet-300" /> Built with
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            "React 19",
            "Vite",
            "Tailwind CSS 4",
            "Framer Motion",
            "Recharts",
            "tRPC",
            "Express",
            "Gemini",
            "canvas-confetti",
            "wouter",
          ].map(tech => (
            <span key={tech} className="chip !px-2.5 !py-1 !text-[0.7rem]">
              {tech}
            </span>
          ))}
        </div>
        <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4 font-mono text-[0.74rem] leading-relaxed text-soft">
          <p>pnpm install</p>
          <p>pnpm dev # http://localhost:3000</p>
          <p className="mt-2 text-[0.68rem]">
            # AI credentials come from MANUS_API_URL / MANUS_API_KEY in the environment
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/discover" className="btn-primary !py-2.5 !text-xs">
            <GraduationCap className="h-3.5 w-3.5" /> Start my journey
          </Link>
          <Link href="/agent" className="btn-ghost !py-2.5 !text-xs">
            <Bot className="h-3.5 w-3.5" /> Ask the agent
          </Link>
        </div>
      </section>
    </div>
  );
}
