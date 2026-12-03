import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BadgeCheck,
  BookOpen,
  Check,
  ChevronDown,
  Code2,
  Compass,
  Flame,
  GraduationCap,
  Lightbulb,
  RefreshCw,
  Route,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ProgressRing } from "@/components/ProgressRing";
import { Thinking } from "@/components/Thinking";
import { celebrate } from "@/lib/celebrate";
import {
  flattenMilestones,
  getChosenPath,
  getFocus,
  getLevel,
  getProgress,
  getRoadmap,
  milestoneKey,
  toSnapshot,
  useProfile,
} from "@/lib/profile";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { ROADMAP_FOCUSES, type Milestone, type MilestoneType } from "@shared/career";

const TYPE_META: Record<MilestoneType, { icon: typeof BookOpen; tint: string; label: string }> = {
  qualification: { icon: GraduationCap, tint: "text-violet-300 bg-violet-500/15", label: "Course" },
  certification: { icon: BadgeCheck, tint: "text-cyan-300 bg-cyan-500/15", label: "Certificate" },
  skill: { icon: Code2, tint: "text-sky-300 bg-sky-500/15", label: "Skill" },
  project: { icon: Target, tint: "text-amber-300 bg-amber-500/15", label: "Project" },
  experience: { icon: Award, tint: "text-emerald-300 bg-emerald-500/15", label: "Experience" },
  exam: { icon: BookOpen, tint: "text-fuchsia-300 bg-fuchsia-500/15", label: "Exam" },
};

function MilestoneRow({
  milestone,
  checked,
  onToggle,
  index,
}: {
  milestone: Milestone;
  checked: boolean;
  onToggle: () => void;
  index: number;
}) {
  const meta = TYPE_META[milestone.type] ?? TYPE_META.skill;
  const Icon = meta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className={cn(
        "relative rounded-2xl border p-3.5 transition sm:p-4",
        checked
          ? "border-emerald-300/25 bg-emerald-400/[0.07]"
          : "border-white/10 bg-white/[0.035] hover:border-white/20"
      )}
    >
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={checked}
          aria-label={checked ? `Mark ${milestone.title} as not done` : `Mark ${milestone.title} as done`}
          className={cn(
            "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border transition",
            checked
              ? "border-emerald-300 bg-emerald-400 text-[#062318] shadow-[0_0_18px_-2px_rgba(52,211,153,0.8)]"
              : "border-white/25 bg-white/5 text-transparent hover:border-violet-300"
          )}
        >
          <motion.span
            initial={false}
            animate={{ scale: checked ? 1 : 0.6, opacity: checked ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
          >
            <Check className="h-4 w-4" strokeWidth={3.5} />
          </motion.span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.08em]",
                meta.tint
              )}
            >
              <Icon className="h-3 w-3" /> {meta.label}
            </span>
            <span className="text-[0.66rem] text-soft">{milestone.duration}</span>
            <span className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-amber-400/10 px-2 py-0.5 text-[0.6rem] font-bold text-amber-300">
              <Zap className="h-3 w-3" /> +{milestone.points}
            </span>
          </div>
          <p
            className={cn(
              "mt-1.5 font-display text-[0.95rem] font-bold leading-snug",
              checked && "text-soft line-through decoration-emerald-300/60"
            )}
          >
            {milestone.title}
          </p>
          <p className="mt-0.5 text-[0.8rem] leading-relaxed text-soft">{milestone.detail}</p>
          {milestone.resource ? (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[0.72rem] text-cyan-200/90">
              <Lightbulb className="h-3 w-3" /> {milestone.resource}
            </p>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

function FocusMenu({ onPick, busy }: { onPick: (focus: string) => void; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const { profile } = useProfile();
  const activeFocus = getFocus(profile);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        disabled={busy}
        aria-expanded={open}
        className="btn-ghost !gap-2 !py-2.5 !text-xs"
      >
        <RefreshCw className={cn("h-3.5 w-3.5", busy && "animate-spin")} />
        Regenerate with a focus
        <ChevronDown className={cn("h-3.5 w-3.5 transition", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            className="glass-strong absolute right-0 z-20 mt-2 w-64 rounded-2xl p-2"
          >
            <p className="px-2 pb-1 pt-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-soft">
              Same path, new angle
            </p>
            {ROADMAP_FOCUSES.map(focus => (
              <button
                key={focus.id}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onPick(focus.id);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[0.8rem] transition hover:bg-white/10",
                  activeFocus === focus.id && "bg-white/10 font-semibold"
                )}
              >
                <span>{focus.emoji}</span>
                <span className="flex-1">{focus.label}</span>
                {activeFocus === focus.id ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : null}
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default function RoadmapPage() {
  const { profile, update, markActive } = useProfile();
  const path = getChosenPath(profile);
  const roadmap = getRoadmap(profile);
  const progress = getProgress(profile);
  const level = getLevel(progress.xp);
  const focus = getFocus(profile);
  const [error, setError] = useState<string | null>(null);
  const [xpFlash, setXpFlash] = useState<number | null>(null);
  const [agentNote, setAgentNote] = useState<{ message: string; suggestions: string[] } | null>(null);
  const generating = useRef(false);

  const roadmapMutation = trpc.career.roadmap.useMutation();
  const nextStep = trpc.career.nextStep.useMutation();

  const generate = async (focusId: string) => {
    if (!path) return;
    setError(null);
    try {
      const result = await roadmapMutation.mutateAsync({
        answers: toSnapshot(profile).answers,
        path,
        focus: focusId,
        demo: profile.demo,
      });
      update(draft => ({
        ...draft,
        roadmaps: { ...draft.roadmaps, [`${path.id}:${focusId}`]: result },
        roadmapFocus: { ...draft.roadmapFocus, [path.id]: focusId },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build the roadmap. Please retry.");
    }
  };

  useEffect(() => {
    if (!path || roadmap || generating.current || roadmapMutation.isPending) return;
    generating.current = true;
    void generate(focus).finally(() => {
      generating.current = false;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path?.id, focus, Boolean(roadmap)]);

  const milestones = useMemo(() => flattenMilestones(roadmap), [roadmap]);
  const pathId = profile.chosenPathId ?? "";

  const toggle = (milestone: Milestone) => {
    if (!roadmap) return;
    const key = milestoneKey(pathId, milestone.id);
    const nowChecked = !profile.completed[key];
    const completedCount = milestones.filter(
      m => profile.completed[milestoneKey(pathId, m.id)] || (nowChecked && m.id === milestone.id)
    ).length;

    update(draft => ({
      ...draft,
      completed: { ...draft.completed, [key]: nowChecked },
    }));

    if (nowChecked) {
      markActive();
      setXpFlash(milestone.points);
      window.setTimeout(() => setXpFlash(null), 1400);
      if (completedCount >= milestones.length) celebrate("big");
      else celebrate("small");

      const snapshot = toSnapshot({
        ...profile,
        completed: { ...profile.completed, [key]: true },
      });
      nextStep
        .mutateAsync({
          profile: snapshot,
          completedTitle: milestone.title,
          completedDetail: milestone.detail,
        })
        .then(setAgentNote)
        .catch(() => setAgentNote(null));
    }
  };

  if (!path) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl border border-white/10 bg-white/5">
          <Compass className="h-7 w-7 text-violet-300" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold">Pick a path first</h1>
        <p className="mt-2 text-sm text-soft">
          Your roadmap is built around one chosen path, so your milestones actually fit you.
        </p>
        <Link href="/discover" className="btn-primary mt-5 inline-flex">
          {profile.discovery ? "Choose from my 3 paths" : "Take the 10 questions"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[1.8rem] border border-white/10 p-6 sm:p-8">
        <div className="hero-wash pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-cyan-400/20 blur-[70px]" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="chip">
              <Route className="h-3.5 w-3.5 text-cyan-300" /> Your roadmap
            </span>
            <h1 className="mt-3 flex items-start gap-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              <span className="mt-0.5 shrink-0 text-[1.4rem] leading-none sm:text-[1.8rem]">
                {path.emoji}
              </span>
              <span>{roadmap?.pathTitle ?? path.title}</span>
            </h1>
            <p className="mt-1 text-[0.8rem] text-cyan-200">
              {path.stream.name} after Class 10 · {path.stream.subjects}
            </p>
            <p className="mt-3 max-w-xl text-[0.86rem] leading-relaxed text-soft">
              {roadmap?.overview ?? "Building your personalised steps…"}
            </p>
          </div>

          <div className="glass flex items-center gap-4 rounded-3xl p-3.5">
            <ProgressRing
              value={progress.percent}
              size={74}
              stroke={6}
              label={`${progress.percent}%`}
              sublabel="done"
              id="roadmap"
            />
            <div>
              <p className="inline-flex items-center gap-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-amber-300">
                <Trophy className="h-3.5 w-3.5" /> Level {level.level}
              </p>
              <p className="font-display text-lg font-extrabold leading-tight">{progress.xp} XP</p>
              <p className="text-[0.68rem] text-soft">
                {progress.done}/{progress.total || "…"} steps · {level.next} XP to next
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="relative h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-amber-400 shadow-[0_0_20px_rgba(139,92,246,0.8)]"
            animate={{ width: `${Math.max(progress.percent, 2)}%` }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[0.72rem] text-soft">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/10 px-2 py-1 font-semibold text-amber-300">
              <Flame className="h-3.5 w-3.5" /> Keep the streak alive
            </span>
            <span className="hidden sm:inline">
              Focus: {ROADMAP_FOCUSES.find(f => f.id === focus)?.label ?? "Balanced"}
            </span>
          </div>
          <div className="flex gap-2">
            <Link href="/discover" className="btn-ghost !py-2.5 !text-xs">
              Change path
            </Link>
            <FocusMenu onPick={generate} busy={roadmapMutation.isPending} />
          </div>
        </div>
      </section>

      <AnimatePresence>
        {xpFlash ? (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-2 text-sm font-bold text-amber-200 backdrop-blur-xl lg:bottom-10"
          >
            <Zap className="mr-1 inline h-4 w-4" /> +{xpFlash} XP
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {agentNote ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-card border-violet-400/30 p-4"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400">
                <Sparkles className="h-4 w-4 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-violet-300">
                  Mentor's next step
                </p>
                <p className="mt-1 text-[0.86rem] leading-relaxed">{agentNote.message}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {agentNote.suggestions.map(s => (
                    <span key={s} className="chip !px-2.5 !py-1 !text-[0.68rem]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAgentNote(null)}
                className="text-xs text-soft hover:text-foreground"
                aria-label="Dismiss"
              >
                ✕
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm">
          <p className="font-semibold text-rose-200">{error}</p>
          <button type="button" onClick={() => generate(focus)} className="btn-ghost mt-3 !py-2 !text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Try again
          </button>
        </div>
      ) : null}

      {!roadmap || roadmapMutation.isPending ? (
        <Thinking
          title={roadmapMutation.isPending ? "Rebuilding your roadmap" : "Building your roadmap"}
          lines={[
            "Mapping Class 11 and 12…",
            "Adding certifications and projects…",
            "Planning years 1 to 5…",
            "Adding XP to every step…",
          ]}
          cards={3}
        />
      ) : (
        <div className="relative space-y-6 pl-5 sm:pl-7">
          <div
            className="pointer-events-none absolute bottom-2 left-[7px] top-2 w-[2px] rounded-full bg-gradient-to-b from-cyan-400/70 via-violet-500/60 to-amber-400/40 sm:left-[11px]"
            aria-hidden="true"
          />
          {roadmap.phases.map((phase, phaseIndex) => (
            <section key={phase.id} className="relative">
              <span
                className={cn(
                  "absolute -left-5 top-1.5 grid h-4 w-4 place-items-center rounded-full border-2 sm:-left-7",
                  phaseIndex === 0
                    ? "border-cyan-300 bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.8)]"
                    : "border-violet-400/60 bg-[#141033]"
                )}
                aria-hidden="true"
              />
              <header className="mb-2.5 flex flex-wrap items-baseline gap-2">
                <h2 className="font-display text-base font-bold sm:text-lg">{phase.title}</h2>
                <span className="text-[0.7rem] text-soft">{phase.timeframe}</span>
                {phase.horizon === "long" ? (
                  <span className="chip !px-2 !py-0.5 !text-[0.58rem]">long-term</span>
                ) : null}
              </header>
              <p className="mb-3 text-[0.8rem] text-soft">{phase.summary}</p>
              <div className="space-y-2.5">
                {phase.milestones.map((milestone, index) => (
                  <MilestoneRow
                    key={milestone.id}
                    milestone={milestone}
                    index={index}
                    checked={Boolean(profile.completed[milestoneKey(pathId, milestone.id)])}
                    onToggle={() => toggle(milestone)}
                  />
                ))}
              </div>
            </section>
          ))}

          <p className="pl-1 text-[0.8rem] italic text-soft">“{roadmap.encouragement}”</p>
        </div>
      )}

      {roadmap ? (
        <section className="glass-card p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <Star className="h-4 w-4 text-amber-300" /> One alternative pathway
          </h2>
          <p className="mt-1 text-[0.78rem] text-soft">
            Same interests, a different route. Keep these in your back pocket.
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {roadmap.alternatives.slice(0, 3).map(alt => (
              <div key={alt.title} className="rounded-2xl border border-white/10 bg-white/[0.035] p-3.5">
                <p className="font-display text-sm font-bold">{alt.title}</p>
                <p className="mt-1 text-[0.78rem] text-soft">{alt.why}</p>
                <p className="mt-1.5 text-[0.72rem] text-cyan-200">{alt.stream}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
