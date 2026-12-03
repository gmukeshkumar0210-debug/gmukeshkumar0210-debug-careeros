import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";
import { DEMO_STUDENT, QUIZ, buildAnswers, type DiscoveryResult } from "@shared/career";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/errors";
import { useProfile } from "@/lib/profile";
import { PageHeader, StarMark, Wordmark } from "@/components/kit";
import { ErrorCard, LoadingCard } from "@/components/States";
import { PathCard } from "@/components/PathCard";

type Mode = "intro" | "quiz" | "loading" | "error" | "results";

const LOADING_STEPS = [
  "Reading your answers closely…",
  "Matching your interests and strengths…",
  "Checking which streams fit in India…",
  "Finding an emerging career that suits you…",
  "Writing your three paths…",
];

export default function Discover() {
  const { profile, update, answeredCount, startDemo, reset } = useProfile();
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<Mode>(profile.discovery ? "results" : "intro");
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Record<string, string[]>>(profile.answers);
  const [name, setName] = useState(profile.name);
  const [error, setError] = useState<string | null>(null);
  const advanceTimer = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const discover = trpc.career.discover.useMutation();

  function clearTimer() {
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    lockedRef.current = false;
  }

  useEffect(() => () => clearTimer(), []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [mode, step]);

  const firstUnanswered = useMemo(() => {
    const index = QUIZ.findIndex(q => (profile.answers[q.id]?.length ?? 0) === 0);
    return index === -1 ? 0 : index;
  }, [profile.answers]);

  function runDiscover(nextName: string, nextPicks: Record<string, string[]>, demo: boolean) {
    setError(null);
    setMode("loading");
    discover.mutate(
      { name: nextName, answers: buildAnswers(nextPicks), demo },
      {
        onSuccess: (data: DiscoveryResult) => {
          update(p => ({
            ...p,
            discovery: data,
            chosenPathId: null,
            roadmaps: {},
            opportunities: {},
            weekly: null,
            notes: [],
          }));
          setMode("results");
        },
        onError: err => {
          setError(errorMessage(err));
          setMode("error");
        },
      }
    );
  }

  function startQuiz() {
    const cleanName = name.trim().slice(0, 40);
    update(p => ({ ...p, name: cleanName }));
    if (answeredCount === QUIZ.length) {
      runDiscover(cleanName, picks, false);
      return;
    }
    setStep(firstUnanswered);
    setMode("quiz");
  }

  function startDemoJourney() {
    if (
      profile.discovery &&
      !profile.demo &&
      !window.confirm(
        "Start the demo student? This replaces the answers and progress saved on this device."
      )
    ) {
      return;
    }
    clearTimer();
    const demoPicks: Record<string, string[]> = {};
    DEMO_STUDENT.answers.forEach(a => {
      demoPicks[a.qid] = [...a.picks];
    });
    setPicks(demoPicks);
    setName(DEMO_STUDENT.name);
    startDemo();
    runDiscover(DEMO_STUDENT.name, demoPicks, true);
  }

  function chooseOption(value: string) {
    if (lockedRef.current) return;
    const question = QUIZ[step];
    const current = picks[question.id] ?? [];
    let next: string[];
    if (question.multi) {
      next = current.includes(value)
        ? current.filter(v => v !== value)
        : current.length >= (question.maxPicks ?? 3)
          ? current
          : [...current, value];
    } else {
      next = [value];
    }
    setPicks({ ...picks, [question.id]: next });

    if (!question.multi) {
      const nextPicks = { ...picks, [question.id]: next };
      lockedRef.current = true;
      advanceTimer.current = window.setTimeout(() => {
        advanceTimer.current = null;
        advance(nextPicks);
      }, 220);
    }
  }

  function advance(currentPicks = picks) {
    clearTimer();
    const question = QUIZ[step];
    if (!(currentPicks[question.id]?.length > 0)) return;
    const merged = { ...currentPicks };
    update(p => ({ ...p, answers: merged, demo: false }));
    if (step === QUIZ.length - 1) {
      runDiscover(name.trim(), merged, false);
      return;
    }
    setStep(s => Math.min(QUIZ.length - 1, s + 1));
  }

  function retake() {
    update(p => ({
      ...p,
      answers: {},
      discovery: null,
      chosenPathId: null,
      roadmaps: {},
      opportunities: {},
      completed: {},
      weekly: null,
      notes: [],
      chat: [],
      reminders: [],
      demo: false,
    }));
    setPicks({});
    setStep(0);
    setMode("intro");
  }

  // ---------------------------------------------------------------- intro
  if (mode === "intro") {
    return (
      <div className="app-column px-4 safe-bottom">
        <div className="flex items-center justify-between pt-5">
          <Wordmark className="text-[1.15rem]" />
          {profile.discovery ? null : (
            <button
              type="button"
              onClick={startDemoJourney}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[0.72rem] font-bold text-primary ring-1 ring-border backdrop-blur transition active:scale-95"
            >
              <Wand2 className="h-3.5 w-3.5" /> Demo student
            </button>
          )}
        </div>

        <section className="relative mt-6 overflow-hidden rounded-[1.8rem] bg-gradient-to-br from-[#3E3AAE] via-[#5B5BD6] to-[#8B7CF6] p-6 text-white shadow-[0_30px_60px_-30px_rgba(62,58,174,0.9)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/15 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-[#A78BFA]/40 blur-2xl"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[0.66rem] font-bold uppercase tracking-[0.14em] backdrop-blur">
              <Sparkles className="h-3 w-3" /> For Class 10 graduates
            </span>
            <h1 className="mt-4 text-[2rem] font-extrabold leading-[1.08] tracking-tight">
              “I don't know what career to choose.”
            </h1>
            <p className="mt-3 text-[0.92rem] leading-relaxed text-white/85">
              You don't need to know yet. Ten quick questions, three paths that actually fit you, and
              one clear next step — today.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-[0.7rem] font-semibold">
              {["10 questions", "3 paths", "1 weekly plan"].map(label => (
                <span key={label} className="rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="glass-card mt-4 p-5">
          <label htmlFor="student-name" className="text-sm font-bold text-foreground">
            What should I call you?
          </label>
          <input
            id="student-name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Your first name (optional)"
            maxLength={40}
            className="mt-2 w-full rounded-xl border border-input bg-white px-4 py-3 text-[0.95rem] outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
          <button
            type="button"
            onClick={startQuiz}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C6CF6] px-4 py-3.5 text-[0.95rem] font-bold text-white shadow-[0_14px_30px_-14px_rgba(91,91,214,0.95)] transition active:scale-[0.99]"
          >
            {answeredCount === QUIZ.length
              ? "See my career paths"
              : answeredCount > 0
                ? `Continue my quiz (${answeredCount}/10 done)`
                : "Start discovering"}
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={startDemoJourney}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F3F0FF] px-4 py-3 text-[0.85rem] font-bold text-primary ring-1 ring-[#DCD6FF] transition active:scale-[0.99]"
          >
            <Wand2 className="h-4 w-4" /> Demo student — see the full journey instantly
          </button>

          <p className="mt-3 text-center text-[0.7rem] leading-relaxed text-muted-foreground">
            Your answers stay on this device. Nothing is shared without you.
          </p>
        </section>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            { emoji: "🧭", title: "Discover", text: "What fits you" },
            { emoji: "🗺️", title: "Roadmap", text: "Step by step" },
            { emoji: "🤖", title: "Agent", text: "Weekly nudges" },
          ].map(item => (
            <div key={item.title} className="rounded-2xl bg-white/70 p-3 text-center ring-1 ring-white">
              <div className="text-xl" aria-hidden="true">
                {item.emoji}
              </div>
              <p className="mt-1 text-[0.76rem] font-bold text-foreground">{item.title}</p>
              <p className="text-[0.66rem] text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </section>
      </div>
    );
  }

  // ---------------------------------------------------------------- quiz
  if (mode === "quiz") {
    const question = QUIZ[step];
    const selected = picks[question.id] ?? [];
    const atMax = question.multi && selected.length >= (question.maxPicks ?? 3);
    const progress = Math.round((step / QUIZ.length) * 100);

    return (
      <div className="app-column px-4 safe-bottom">
        <div className="flex items-center justify-between pt-5">
          <button
            type="button"
            onClick={() => {
              clearTimer();
              if (step === 0) setMode("intro");
              else setStep(s => s - 1);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-[0.72rem] font-bold text-foreground/70 ring-1 ring-border backdrop-blur"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <Wordmark className="text-[0.95rem]" />
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-[0.7rem] font-bold">
            <span className="uppercase tracking-[0.14em] text-primary/80">
              Question {step + 1} of {QUIZ.length}
            </span>
            <span className="text-muted-foreground">{progress}%</span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-[#E9E5FA]"
            role="progressbar"
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={QUIZ.length}
            aria-label="Quiz progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-[#7C6CF6] to-secondary transition-all duration-500"
              style={{ width: `${Math.max(progress, 6)}%` }}
            />
          </div>
        </div>

        <div key={question.id} className="animate-fade-up">
          <div className="mt-6 flex items-start gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EFECFF] to-white text-xl ring-1 ring-white"
              aria-hidden="true"
            >
              {question.emoji}
            </span>
            <div>
              <h2
                id={`quiz-${question.id}`}
                className="text-[1.28rem] font-extrabold leading-tight tracking-tight text-foreground"
              >
                {question.title}
              </h2>
              <p className="mt-1 text-[0.78rem] leading-snug text-muted-foreground">{question.hint}</p>
            </div>
          </div>

          <div
            className="mt-4 space-y-2"
            role="group"
            aria-labelledby={`quiz-${question.id}`}
          >
            {question.options.map(option => {
              const isSelected = selected.includes(option.value);
              const disabled = !isSelected && atMax;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => chooseOption(option.value)}
                  aria-pressed={isSelected}
                  disabled={disabled}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-150 ${
                    isSelected
                      ? "border-primary/60 bg-[#F1EEFF] shadow-[0_8px_20px_-14px_rgba(91,91,214,0.9)]"
                      : "border-border bg-white/85 hover:border-primary/30 hover:bg-white"
                  } ${disabled ? "opacity-45" : "active:scale-[0.99]"}`}
                >
                  <span className="text-lg" aria-hidden="true">
                    {option.emoji ?? "•"}
                  </span>
                  <span
                    className={`flex-1 text-[0.86rem] font-semibold leading-snug ${
                      isSelected ? "text-primary" : "text-foreground/85"
                    }`}
                  >
                    {option.label}
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                      isSelected ? "border-primary bg-primary text-white" : "border-[#D6D1EC]"
                    }`}
                  >
                    {isSelected ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                  </span>
                </button>
              );
            })}
          </div>

          {question.multi ? (
            <p className="mt-2 text-center text-[0.7rem] text-muted-foreground">
              Pick up to {question.maxPicks ?? 3} · {selected.length} chosen
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => advance()}
          disabled={selected.length === 0}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C6CF6] px-4 py-3.5 text-[0.95rem] font-bold text-white shadow-[0_14px_30px_-14px_rgba(91,91,214,0.95)] transition enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {step === QUIZ.length - 1 ? "Finish and see my paths" : "Next question"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // ---------------------------------------------------------------- loading / error
  if (mode === "loading" || discover.isPending) {
    return (
      <div className="app-column px-4 safe-bottom pt-10">
        <LoadingCard title="Your AI mentor is thinking…" steps={LOADING_STEPS} />
        <p className="mt-4 text-center text-[0.74rem] leading-relaxed text-muted-foreground">
          This usually takes 10–30 seconds. Keep this screen open — we'll save the result.
        </p>
      </div>
    );
  }

  if (mode === "error") {
    return (
      <div className="app-column px-4 safe-bottom pt-10">
        <ErrorCard
          message={error ?? "We couldn't build your paths just now."}
          onRetry={() => runDiscover(name.trim(), picks, profile.demo)}
        />
        <button
          type="button"
          onClick={() => setMode(answeredCount === QUIZ.length ? "quiz" : "intro")}
          className="mt-3 w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-foreground/80 ring-1 ring-border"
        >
          Go back — my answers are saved
        </button>
      </div>
    );
  }

  // ---------------------------------------------------------------- results
  const discovery = profile.discovery;
  if (!discovery) {
    return (
      <div className="app-column px-4 safe-bottom pt-10">
        <ErrorCard
          message="Your paths aren't here yet."
          onRetry={() => setMode("intro")}
          retryLabel="Start again"
        />
      </div>
    );
  }

  return (
    <div className="app-column px-4 safe-bottom">
      <div className="flex items-center justify-between pt-5">
        <Wordmark className="text-[1.05rem]" />
        <button
          type="button"
          onClick={retake}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[0.7rem] font-bold text-muted-foreground ring-1 ring-border backdrop-blur"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Retake
        </button>
      </div>

      <PageHeader
        eyebrow={`${discovery.paths.length} paths for you`}
        title={discovery.greeting || `Here's what fits you${profile.name ? `, ${profile.name}` : ""}`}
        subtitle={discovery.summary}
      />

      <div className="mt-4 rounded-2xl border border-[#E2DDF8] bg-white/70 p-3.5 backdrop-blur">
        <p className="flex items-center gap-1.5 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-primary/80">
          <StarMark className="h-3.5 w-3.5" /> Based on your answers
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {buildAnswers(profile.answers)
            .filter(a => a.picks.length)
            .map(a => (
              <span
                key={a.qid}
                className="rounded-lg bg-[#F5F3FF] px-2 py-1 text-[0.7rem] font-medium text-foreground/75 ring-1 ring-[#EAE6FA]"
              >
                {a.picks.join(" · ")}
              </span>
            ))}
        </div>
      </div>

      <div className="mt-5 space-y-3.5">
        {discovery.paths.map((path, index) => (
          <PathCard
            key={path.id}
            path={path}
            index={index}
            selected={profile.chosenPathId === path.id}
            onChoose={() => {
              update(p => ({ ...p, chosenPathId: path.id, weekly: null }));
              setLocation("/roadmap");
            }}
            onOpen={() => setLocation("/roadmap")}
          />
        ))}
      </div>

      <div className="glass-card mt-4 flex items-start gap-3 p-4">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p className="text-[0.8rem] font-bold text-foreground">This week's free tip</p>
          <p className="mt-0.5 text-[0.8rem] leading-relaxed text-muted-foreground">{discovery.tip}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => runDiscover(profile.name, profile.answers, false)}
          className="w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-primary ring-1 ring-border transition active:scale-[0.99]"
        >
          Show me three different paths
        </button>
        <button
          type="button"
          onClick={retake}
          className="w-full rounded-xl px-4 py-2.5 text-[0.8rem] font-semibold text-muted-foreground"
        >
          Start over with new answers
        </button>
      </div>

      {profile.demo ? (
        <p className="mt-2 text-center text-[0.68rem] text-muted-foreground">
          Demo profile · generated live by Gemini
        </p>
      ) : null}
      <div className="mt-4 border-t border-border/70 pt-4 text-center">
        <button
          type="button"
          onClick={() => {
            if (!window.confirm("Delete your answers, path, progress and chat from this device?")) return;
            reset();
            setPicks({});
            setStep(0);
            setMode("intro");
          }}
          className="rounded-lg px-3 py-2 text-[0.72rem] font-semibold text-[#B23B3B] hover:bg-[#FFF0F0]"
        >
          Delete my saved data
        </button>
      </div>
    </div>
  );
}
