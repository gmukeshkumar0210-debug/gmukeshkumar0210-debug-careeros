import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  ChevronRight,
  Compass,
  GraduationCap,
  Lightbulb,
  RefreshCw,
  Rocket,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { ProgressRing } from "@/components/ProgressRing";
import { Thinking } from "@/components/Thinking";
import { trpc } from "@/lib/trpc";
import { useProfile } from "@/lib/profile";
import {
  DEMO_STUDENT,
  QUIZ,
  buildAnswers,
  type CareerPath,
  type StudentAnswers,
} from "@shared/career";
import { cn } from "@/lib/utils";
import { celebrate } from "@/lib/celebrate";
import { sanitizeInput } from "@/lib/security";

/** Animated number that counts up when it enters the screen. */
function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function MatchBadge({ score }: { score: number }) {
  const shown = useCountUp(score);
  return (
    <div className="relative grid h-16 w-16 shrink-0 place-items-center">
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx="32" cy="32" r="27" fill="none" stroke="var(--track)" strokeWidth="5" />
        <motion.circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          stroke="url(#match-grad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 27}
          initial={{ strokeDashoffset: 2 * Math.PI * 27 }}
          animate={{ strokeDashoffset: 2 * Math.PI * 27 * (1 - score / 100) }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
        <defs>
          <linearGradient id="match-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="text-center leading-none">
        <span className="font-display text-lg font-extrabold">{shown}%</span>
        <span className="mt-0.5 block text-[0.5rem] font-bold uppercase tracking-[0.1em] text-soft">
          match
        </span>
      </div>
    </div>
  );
}

function PathCard({
  path,
  index,
  onChoose,
}: {
  path: CareerPath;
  index: number;
  onChoose: (path: CareerPath) => void;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.12, duration: 0.5 }}
      whileHover={{ y: -5 }}
      className="glass-card relative overflow-hidden p-5 sm:p-6"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-60"
        style={{
          background:
            index === 0
              ? "radial-gradient(400px 120px at 10% 0%, rgba(139,92,246,0.35), transparent 70%)"
              : index === 1
                ? "radial-gradient(400px 120px at 10% 0%, rgba(34,211,238,0.28), transparent 70%)"
                : "radial-gradient(400px 120px at 10% 0%, rgba(251,191,36,0.22), transparent 70%)",
        }}
      />
      <div className="relative flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-2xl">
          {path.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip !px-2 !py-0.5 !text-[0.6rem]">{path.category}</span>
            {path.isEmerging ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/10 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-cyan-300 ring-1 ring-cyan-300/30">
                <Rocket className="h-3 w-3" /> Emerging
              </span>
            ) : null}
            {index === 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-400/15 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-violet-200">
                Best fit
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 font-display text-lg font-bold leading-tight sm:text-xl">{path.title}</h3>
          <p className="mt-1 text-[0.82rem] text-soft">{path.tagline}</p>
        </div>
        <MatchBadge score={path.fitScore} />
      </div>

      <div className="relative mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-violet-300">
          Why this fits you
        </p>
        <p className="mt-1.5 text-[0.84rem] leading-relaxed">{path.why}</p>
        <ul className="mt-3 space-y-2">
          {path.whyPoints.slice(0, 3).map(point => (
            <li key={point.answer} className="flex gap-2 text-[0.78rem] leading-snug">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span>
                <span className="font-semibold text-foreground">“{point.answer}”</span>{" "}
                <span className="text-soft">— {point.link}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-3 flex items-start gap-3 rounded-2xl border border-violet-400/20 bg-violet-500/10 p-3.5">
        <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-violet-200">
            After Class 10 → {path.stream.name}
          </p>
          <p className="mt-1 text-[0.8rem] font-medium">{path.stream.subjects}</p>
          <p className="mt-1 text-[0.75rem] text-soft">{path.stream.note}</p>
        </div>
      </div>

      <div className="relative mt-3 flex flex-wrap gap-1.5">
        {path.skills.slice(0, 4).map(skill => (
          <span key={skill} className="chip !px-2.5 !py-1 !text-[0.68rem]">
            {skill}
          </span>
        ))}
      </div>

      <dl className="relative mt-4 grid gap-2 text-[0.76rem] sm:grid-cols-2">
        <div className="rounded-xl bg-white/[0.04] px-3 py-2">
          <dt className="inline-flex items-center gap-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-soft">
            <Briefcase className="h-3 w-3" /> Starting pay
          </dt>
          <dd className="mt-0.5 font-medium">{path.salary}</dd>
        </div>
        <div className="rounded-xl bg-white/[0.04] px-3 py-2">
          <dt className="inline-flex items-center gap-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-soft">
            <TrendingUp className="h-3 w-3" /> Growth
          </dt>
          <dd className="mt-0.5 font-medium">{path.growth}</dd>
        </div>
      </dl>

      <button type="button" onClick={() => onChoose(path)} className="btn-primary relative mt-4 w-full">
        Choose this path <ArrowRight className="h-4 w-4" />
      </button>
    </motion.article>
  );
}

function ResultsView({
  onRetake,
}: {
  onRetake: () => void;
}) {
  const { profile, update, markActive } = useProfile();
  const [, navigate] = useLocation();
  const result = profile.discovery;
  const chosen = profile.chosenPathId;

  if (!result) return null;

  const radarData = result.radar;

  const choose = (path: CareerPath) => {
    update(draft => ({
      ...draft,
      chosenPathId: path.id,
      weekly: draft.weekly?.pathId === path.id ? draft.weekly : null,
    }));
    markActive();
    celebrate("small");
    navigate("/roadmap");
  };

  return (
    <div className="space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[1.8rem] border border-white/10 p-6 sm:p-8"
      >
        <div className="hero-wash pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-violet-500/25 blur-[70px]" />
        <span className="chip">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> Your results
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
          {result.headline}
        </h1>
        <p className="mt-2 text-sm font-semibold text-cyan-200">{result.greeting}</p>
        <p className="mt-2 max-w-2xl text-[0.9rem] leading-relaxed text-soft">{result.summary}</p>
      </motion.section>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-card p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Your strengths</h2>
            <span className="chip !px-2 !py-0.5 !text-[0.6rem]">from your answers</span>
          </div>
          <div className="mt-2 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <defs>
                  <linearGradient id="radar-fill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.65} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.55} />
                  </linearGradient>
                </defs>
                <PolarGrid stroke="rgba(167,139,250,0.25)" />
                <PolarAngleAxis
                  dataKey="axis"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11, fontWeight: 600 }}
                />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  dataKey="value"
                  stroke="#A78BFA"
                  strokeWidth={2}
                  fill="url(#radar-fill)"
                  fillOpacity={1}
                  animationDuration={1100}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1.5">
            {radarData.map(axis => (
              <div key={axis.axis} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5">
                <span className="text-[0.68rem] text-soft">{axis.axis}</span>
                <span className="text-[0.7rem] font-bold">{axis.value}</span>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="glass-card flex flex-col justify-between p-5"
        >
          <div>
            <h2 className="font-display text-base font-bold">How to read this</h2>
            <ul className="mt-3 space-y-3 text-[0.84rem] leading-relaxed text-soft">
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                Higher spikes show where your answers feel most natural — not what you're "best" at.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-300" />
                The match % compares your full profile with each path, not one answer.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                You can retake this any time. Nothing is locked in.
              </li>
            </ul>
          </div>
          <div className="mt-5 rounded-2xl border border-amber-300/25 bg-amber-400/10 p-3.5">
            <p className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-amber-200">
              <Lightbulb className="h-3.5 w-3.5" /> Try this week
            </p>
            <p className="mt-1 text-[0.84rem] leading-relaxed">{result.tip}</p>
          </div>
          <button type="button" onClick={onRetake} className="btn-ghost mt-4 !py-2.5 !text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Edit my answers
          </button>
        </motion.section>
      </div>

      <div>
        <h2 className="font-display text-lg font-bold">
          Three paths that fit you
          <span className="ml-2 text-xs font-medium text-soft">tap one to build your roadmap</span>
        </h2>
        <div className="mt-3 grid gap-4">
          {result.paths.map((path, index) => (
            <div key={path.id} className={cn(chosen === path.id && "rounded-3xl glow-ring")}>
              <PathCard path={path} index={index} onChoose={choose} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Discover() {
  const { profile, update, markActive, answeredCount } = useProfile();
  const [mode, setMode] = useState<"intro" | "quiz" | "results">(
    profile.discovery ? "results" : "intro"
  );
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [picks, setPicks] = useState<Record<string, string[]>>(profile.answers);
  const [text, setText] = useState(profile.answers["dream"]?.[0] ?? "");
  const [error, setError] = useState<string | null>(null);
  const demoRan = useRef(false);

  const discover = trpc.career.discover.useMutation();

  const question = QUIZ[index];
  const isText = question?.type === "text";
  const currentPicks = picks[question?.id ?? ""] ?? [];
  const progress = Math.round(((index + (currentPicks.length ? 1 : 0)) / QUIZ.length) * 100);

  const totalAnswered = useMemo(
    () => QUIZ.filter(q => (picks[q.id]?.length ?? 0) > 0).length,
    [picks]
  );

  const runDiscovery = async (finalPicks: Record<string, string[]>, demo: boolean) => {
    setError(null);
    const answers: StudentAnswers = buildAnswers(finalPicks);
    try {
      const result = await discover.mutateAsync({
        name: profile.name,
        answers,
        demo,
      });
      update(draft => ({
        ...draft,
        answers: finalPicks,
        discovery: result,
        chosenPathId: result.paths.some(p => p.id === draft.chosenPathId)
          ? draft.chosenPathId
          : null,
      }));
      markActive();
      setMode("results");
      celebrate("small");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  // The demo student skips the quiz and goes straight to instant cached results.
  useEffect(() => {
    if (demoRan.current) return;
    if (!profile.demo || profile.discovery) return;
    if (totalAnswered < QUIZ.length) return;
    demoRan.current = true;
    void runDiscovery(profile.answers, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.demo, profile.discovery, totalAnswered]);

  const startQuiz = (fromStart: boolean) => {
    const initial = fromStart ? {} : profile.answers;
    setPicks(initial);
    const firstUnanswered = QUIZ.findIndex(q => !(initial[q.id]?.length > 0));
    setIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
    setDirection(1);
    setMode("quiz");
  };

  const setAnswer = (qid: string, values: string[], advance: boolean) => {
    setPicks(prev => ({ ...prev, [qid]: values }));
    if (advance && index < QUIZ.length - 1) {
      setDirection(1);
      setTimeout(() => setIndex(i => i + 1), 220);
    }
  };

  const toggleOption = (value: string) => {
    const q = question;
    if (!q) return;
    if (q.multi) {
      const has = currentPicks.includes(value);
      let next = has ? currentPicks.filter(v => v !== value) : [...currentPicks, value];
      if (q.maxPicks && next.length > q.maxPicks) next = next.slice(-q.maxPicks);
      setAnswer(q.id, next, false);
    } else {
      setAnswer(q.id, [value], true);
    }
  };

  const goNext = () => {
    if (isText) {
      const trimmed = text.trim();
      if (trimmed) setAnswer(question.id, [trimmed], false);
    }
    if (index < QUIZ.length - 1) {
      setDirection(1);
      setIndex(i => i + 1);
    } else {
      const finalPicks = isText && text.trim() ? { ...picks, dream: [text.trim()] } : picks;
      setPicks(finalPicks);
      void runDiscovery(finalPicks, profile.demo);
    }
  };

  const goBack = () => {
    if (index === 0) {
      setMode("intro");
      return;
    }
    setDirection(-1);
    setIndex(i => i - 1);
  };

  const canContinue = isText ? text.trim().length >= 3 : currentPicks.length > 0;

  if (mode === "results" && profile.discovery && !discover.isPending) {
    return (
      <ResultsView
        onRetake={() => {
          setMode("quiz");
          setPicks(profile.answers);
          setIndex(0);
          setText(profile.answers["dream"]?.[0] ?? "");
        }}
      />
    );
  }

  if (discover.isPending) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <Thinking
          title={`Finding paths for ${profile.name || "you"}`}
          lines={[
            "Reading all ten answers…",
            "Spotting patterns in your strengths…",
            "Checking Indian streams and exams…",
            "Matching three paths that actually fit…",
            "Writing your first step…",
          ]}
          cards={3}
        />
      </div>
    );
  }

  if (mode === "quiz" && question) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-soft transition hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-[0.65rem] font-bold uppercase tracking-[0.14em] text-soft">
              <span>
                Question {index + 1} of {QUIZ.length}
              </span>
              <span>{Math.max(progress, 0)}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-amber-400"
                animate={{ width: `${Math.max(progress, 4)}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>
          <ProgressRing
            value={Math.max(progress, 3)}
            size={52}
            stroke={5}
            label={`${index + 1}`}
            id="quiz"
          />
        </div>

        <div className="relative mt-5 min-h-[26rem]">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={question.id}
              custom={direction}
              initial={{ opacity: 0, x: direction * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -40 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="glass-card p-5 sm:p-7"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-2xl">
                {question.emoji}
              </span>
              <h1 className="mt-4 font-display text-xl font-bold leading-tight sm:text-2xl">
                {question.title}
              </h1>
              <p className="mt-1.5 text-[0.82rem] text-soft">{question.hint}</p>

              {isText ? (
                <div className="mt-5">
                  <textarea
                    value={text}
                    onChange={e => setText(sanitizeInput(e.target.value, 400))}
                    rows={5}
                    maxLength={400}
                    placeholder={question.placeholder}
                    className="field resize-none !py-4"
                    autoFocus
                  />
                  <div className="mt-2 flex justify-between text-[0.68rem] text-soft">
                    <span>No right answer — write what you actually feel.</span>
                    <span>{text.length}/400</span>
                  </div>
                </div>
              ) : (
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {question.options.map(option => {
                    const selected = currentPicks.includes(option.value);
                    return (
                      <motion.button
                        key={option.value}
                        type="button"
                        onClick={() => toggleOption(option.value)}
                        whileTap={{ scale: 0.98 }}
                        aria-pressed={selected}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl border p-3.5 text-left text-[0.86rem] font-medium transition",
                          selected
                            ? "border-violet-400/70 bg-violet-500/20 text-foreground shadow-[0_0_30px_-12px_rgba(139,92,246,0.9)]"
                            : "border-white/10 bg-white/[0.035] hover:border-white/25 hover:bg-white/[0.06]"
                        )}
                      >
                        <span className="text-lg">{option.emoji}</span>
                        <span className="flex-1 leading-snug">{option.label}</span>
                        <span
                          className={cn(
                            "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition",
                            selected
                              ? "border-violet-300 bg-violet-400 text-[#1b1038]"
                              : "border-white/25 text-transparent"
                          )}
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-[0.7rem] text-soft">
                  {question.multi
                    ? `Pick up to ${question.maxPicks ?? 3} · ${currentPicks.length} selected`
                    : isText
                      ? "Your words help the AI explain its choices."
                      : "Tap one to continue."}
                </p>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={!canContinue}
                  className="btn-primary !px-5 !py-3 !text-sm disabled:cursor-not-allowed"
                >
                  {index === QUIZ.length - 1 ? "See my paths" : "Continue"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm">
            <p className="font-semibold text-rose-200">{error}</p>
            <button
              type="button"
              onClick={() => runDiscovery(picks, profile.demo)}
              className="btn-ghost mt-3 !py-2 !text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Try again
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  // Intro
  return (
    <div className="mx-auto max-w-2xl">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[1.8rem] border border-white/10 p-6 sm:p-9"
      >
        <div className="hero-wash pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-violet-500/25 blur-[60px]" />
        <span className="chip">
          <Compass className="h-3.5 w-3.5 text-cyan-300" /> Discover
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
          Ten questions.
          <br />
          <span className="text-gradient">Three paths that fit you.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-soft">
          No marks, no "right" answers. Tap what feels like you and our AI mentor will explain, in
          your own words, why each path suits you — and which stream to pick after Class 10.
        </p>

        <ul className="mt-5 grid gap-2 text-[0.82rem] sm:grid-cols-2">
          {[
            "A radar of your strengths",
            "3 paths with a match %",
            "The stream after Class 10",
            "One next step for today",
          ].map(item => (
            <li key={item} className="flex items-center gap-2 text-soft">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-violet-500/20 text-violet-200">
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => startQuiz(answeredCount === 0)}
            className="btn-primary"
          >
            {answeredCount > 0 && answeredCount < QUIZ.length
              ? `Resume — ${answeredCount}/10 answered`
              : "Start the 10 questions"}
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const demoPicks: Record<string, string[]> = {};
              DEMO_STUDENT.answers.forEach(a => {
                demoPicks[a.qid] = [...a.picks];
              });
              setPicks(demoPicks);
              void runDiscovery(demoPicks, false);
            }}
            className="btn-ghost"
          >
            <Wand2 className="h-4 w-4 text-cyan-300" /> Use demo answers
          </button>
        </div>

        <p className="mt-4 text-[0.7rem] text-soft">
          Your answers stay in this browser. You can reset them any time.
        </p>
      </motion.section>

      <section className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Compass, title: "Your strengths", text: "A radar built from all ten answers." },
          { icon: GraduationCap, title: "Your stream", text: "MPC, BiPC, MEC, CEC, HEC or diploma." },
          { icon: Sparkles, title: "Your paths", text: "One emerging career in every result." },
        ].map(card => (
          <div key={card.title} className="glass-card p-4">
            <card.icon className="h-4 w-4 text-violet-300" />
            <p className="mt-2 text-sm font-bold">{card.title}</p>
            <p className="mt-0.5 text-[0.76rem] text-soft">{card.text}</p>
          </div>
        ))}
      </section>

      <button
        type="button"
        onClick={() => startQuiz(false)}
        className="mt-4 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm transition hover:bg-white/[0.06]"
      >
        <span className="flex items-center gap-2 font-semibold">
          <ChevronRight className="h-4 w-4 text-cyan-300" /> Already answered? Continue where you
          stopped
        </span>
        <span className="text-[0.7rem] text-soft">{answeredCount}/10</span>
      </button>
    </div>
  );
}
