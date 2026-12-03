import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck2,
  Compass,
  Flame,
  GraduationCap,
  Map,
  MessageCircleHeart,
  Play,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { ProgressRing } from "@/components/ProgressRing";
import { getChosenPath, getLevel, getProgress, getStreak, useProfile } from "@/lib/profile";
import { cn } from "@/lib/utils";

const WORRIES = [
  "I don't know what career to choose.",
  "Which stream should I pick after Class 10?",
  "What skills should I learn first?",
  "Which project should I build?",
  "How do I get my first job?",
];

/** Classic type-and-delete loop. Pauses on full phrases so they can be read. */
function useTypewriter(phrases: string[], speed = 38) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const phrase = phrases[index % phrases.length];
    let delay = deleting ? speed / 2 : speed;

    if (!deleting && text === phrase) delay = 2100;
    if (deleting && text === "") delay = 280;

    const timer = setTimeout(() => {
      if (!deleting && text === phrase) {
        setDeleting(true);
        return;
      }
      if (deleting && text === "") {
        setDeleting(false);
        setIndex(i => (i + 1) % phrases.length);
        return;
      }
      setText(phrase.slice(0, deleting ? text.length - 1 : text.length + 1));
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, index, phrases, speed]);

  return text;
}

const FEATURES = [
  {
    icon: Compass,
    title: "Find your fit",
    text: "Ten quick questions become three paths that match how you actually think — plus the stream to pick.",
    tint: "from-violet-500/25 to-fuchsia-500/10",
    iconTint: "text-violet-300",
  },
  {
    icon: Map,
    title: "Build a roadmap",
    text: "This month's skills, a starter project, certifications and milestones up to five years — with XP as you tick.",
    tint: "from-cyan-400/20 to-sky-500/10",
    iconTint: "text-cyan-300",
  },
  {
    icon: CalendarCheck2,
    title: "This week's plan",
    text: "Three learning tasks, one project step and one hackathon to explore — each with a reason tied to you.",
    tint: "from-amber-400/20 to-orange-500/10",
    iconTint: "text-amber-300",
  },
  {
    icon: MessageCircleHeart,
    title: "Ask anything",
    text: "Your agent remembers your answers, chosen path and progress — and never decides for you.",
    tint: "from-fuchsia-500/20 to-violet-500/10",
    iconTint: "text-fuchsia-300",
  },
];

const STEPS = [
  { n: "01", title: "Answer 10 questions", text: "Tap the options that feel like you. No marks, no wrong answers." },
  { n: "02", title: "See 3 paths", text: "A radar of your strengths and a match score, explained with your own words." },
  { n: "03", title: "Pick and plan", text: "Choose one path, get a roadmap, and start this week's plan today." },
];

export default function Welcome() {
  const { profile, startDemo } = useProfile();
  const [, navigate] = useLocation();
  const typed = useTypewriter(WORRIES);
  const path = getChosenPath(profile);
  const progress = getProgress(profile);
  const level = getLevel(progress.xp);
  const streak = getStreak(profile.activeDays);
  const hasJourney = Boolean(profile.discovery);
  const demoStarted = useRef(false);

  useEffect(() => {
    if (profile.demo && profile.discovery) demoStarted.current = true;
  }, [profile.demo, profile.discovery]);

  const tryDemo = () => {
    startDemo();
    navigate("/discover");
  };

  return (
    <div className="space-y-16">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 px-5 py-10 sm:px-9 sm:py-14 lg:px-12">
        <div className="hero-wash pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-violet-500/30 blur-[90px] animate-float" />
        <div className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-96 w-96 rounded-full bg-cyan-400/20 blur-[110px] animate-float-slow" />
        <div className="pointer-events-none absolute right-16 top-10 -z-10 h-40 w-40 rounded-full bg-amber-400/15 blur-[70px]" />

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="chip">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Built for Class 10 graduates
            </span>

            <h1 className="mt-5 font-display text-[2.1rem] font-extrabold leading-[1.05] sm:text-[2.9rem]">
              From <span className="text-gradient">career confusion</span> to career clarity
            </h1>

            <p className="mt-5 min-h-[3.6rem] font-display text-lg font-semibold text-soft sm:min-h-[2.6rem] sm:text-xl">
              <span aria-hidden="true">“</span>
              {typed}
              <span className="animate-caret text-violet-300">|</span>
              <span aria-hidden="true">”</span>
            </p>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-soft">
              You don't need to know yet. Ten quick questions, three paths that actually fit you, and
              one clear next step — today.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={hasJourney ? "/discover" : "/discover"} className="btn-primary">
                {hasJourney ? "Continue my journey" : "Start my journey"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={tryDemo} className="btn-ghost">
                <Play className="h-4 w-4 text-cyan-300" />
                Try demo student
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.7rem] font-medium text-soft">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-amber-300" /> Personalised by Gemini
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-violet-300" /> Indian streams & exams
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-cyan-300" /> Free to start
              </span>
            </div>
          </div>

          {/* Floating preview stack */}
          <div className="relative mx-auto w-full max-w-sm">
            <motion.div
              initial={{ opacity: 0, y: 24, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: -2.5 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="glass rounded-3xl p-5 pb-16"
            >
              <div className="flex items-center justify-between">
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-soft">
                  Your radar
                </span>
                <span className="chip !px-2 !py-0.5 !text-[0.6rem]">Ananya</span>
              </div>
              <div className="mt-4 space-y-2.5">
                {[
                  { label: "Creativity", value: 91, color: "from-fuchsia-400 to-violet-500" },
                  { label: "Technology", value: 84, color: "from-cyan-400 to-sky-500" },
                  { label: "Logic & maths", value: 66, color: "from-amber-300 to-orange-400" },
                  { label: "People", value: 58, color: "from-emerald-300 to-teal-400" },
                ].map((bar, i) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-[0.68rem] font-medium text-soft">
                      <span>{bar.label}</span>
                      <span>{bar.value}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className={cn("h-full rounded-full bg-gradient-to-r", bar.color)}
                        initial={{ width: 0 }}
                        animate={{ width: `${bar.value}%` }}
                        transition={{ delay: 0.4 + i * 0.12, duration: 0.9 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24, rotate: 4 }}
              animate={{ opacity: 1, y: 0, rotate: 2 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="glass-strong absolute -bottom-20 -left-2 w-[16rem] rounded-3xl p-4 sm:-left-8"
            >
              <div className="flex items-center gap-3">
                <ProgressRing value={92} size={62} stroke={6} label="92%" sublabel="match" id="hero" />
                <div>
                  <p className="font-display text-sm font-bold">UI/UX Designer</p>
                  <p className="text-[0.68rem] text-soft">Arts/Humanities · UCEED</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[0.65rem] font-semibold text-amber-300">
                <Flame className="h-3 w-3" /> 6-day streak
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CONTINUE */}
      {hasJourney ? (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div className="flex items-center gap-4">
            <ProgressRing
              value={progress.percent}
              size={64}
              stroke={6}
              label={`${progress.percent}%`}
              id="welcome-progress"
            />
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-soft">
                Journey in progress
              </p>
              <p className="font-display text-base font-bold">
                {path ? path.title : `${profile.discovery?.paths.length ?? 0} paths waiting for you`}
              </p>
              <p className="text-xs text-soft">
                Level {level.level} · {progress.xp} XP · {streak}-day streak
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/discover" className="btn-ghost !py-2.5 !text-xs">
              Results
            </Link>
            <Link href={path ? "/roadmap" : "/discover"} className="btn-primary !py-2.5 !text-xs">
              {path ? "Open roadmap" : "Choose a path"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </motion.section>
      ) : null}

      {/* FEATURES */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-violet-300">
              What you get
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">A plan, not a pep talk</h2>
          </div>
          <Link href="/about" className="hidden text-xs font-semibold text-soft hover:text-foreground sm:block">
            How it works →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature, i) => (
            <motion.article
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className={cn("glass-card group relative overflow-hidden p-5")}
            >
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70",
                  feature.tint
                )}
              />
              <div className="relative">
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5">
                  <feature.icon className={cn("h-5 w-5", feature.iconTint)} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold">{feature.title}</h3>
                <p className="mt-1.5 text-[0.83rem] leading-relaxed text-soft">{feature.text}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* STEPS */}
      <section className="glass-card overflow-hidden p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold sm:text-2xl">Two minutes, three steps</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {STEPS.map(step => (
            <div key={step.n} className="relative">
              <span className="font-display text-3xl font-extrabold text-white/15">{step.n}</span>
              <h3 className="mt-1 font-display text-sm font-bold">{step.title}</h3>
              <p className="mt-1 text-[0.8rem] leading-relaxed text-soft">{step.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-soft">Ready when you are. You can change your mind any time.</p>
          <Link href="/discover" className="btn-primary !py-3 !text-sm">
            Start my journey <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
