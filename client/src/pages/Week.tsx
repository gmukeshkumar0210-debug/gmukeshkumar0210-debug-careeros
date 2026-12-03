import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Check,
  Clock,
  Flame,
  RefreshCw,
  Rocket,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ProgressRing } from "@/components/ProgressRing";
import { Thinking } from "@/components/Thinking";
import { celebrate } from "@/lib/celebrate";
import {
  currentWeekKey,
  getChosenPath,
  getProgress,
  getRoadmap,
  getStreak,
  toSnapshot,
  useProfile,
} from "@/lib/profile";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import type { WeeklyTask } from "@shared/career";

const KIND_META: Record<
  WeeklyTask["kind"],
  { icon: typeof BookOpen; label: string; tint: string; ring: string }
> = {
  learn: {
    icon: BookOpen,
    label: "Learn",
    tint: "text-cyan-300 bg-cyan-500/15",
    ring: "ring-cyan-300/30",
  },
  project: {
    icon: Target,
    label: "Project step",
    tint: "text-amber-300 bg-amber-500/15",
    ring: "ring-amber-300/30",
  },
  opportunity: {
    icon: Trophy,
    label: "Hackathon / contest",
    tint: "text-violet-300 bg-violet-500/15",
    ring: "ring-violet-300/30",
  },
};

function TaskCard({
  task,
  done,
  onToggle,
  index,
}: {
  task: WeeklyTask;
  done: boolean;
  onToggle: () => void;
  index: number;
}) {
  const meta = KIND_META[task.kind] ?? KIND_META.learn;
  const Icon = meta.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className={cn(
        "glass-card relative p-4 transition sm:p-5",
        done && "opacity-70"
      )}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={done}
          aria-label={done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
          className={cn(
            "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-xl border transition",
            done
              ? "border-emerald-300 bg-emerald-400 text-[#062318] shadow-[0_0_20px_-2px_rgba(52,211,153,0.8)]"
              : "border-white/25 bg-white/5 text-transparent hover:border-violet-300"
          )}
        >
          <motion.span
            initial={false}
            animate={{ scale: done ? 1 : 0.6, opacity: done ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 22 }}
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
            <span className="inline-flex items-center gap-1 text-[0.66rem] text-soft">
              <Clock className="h-3 w-3" /> {task.minutes} min
            </span>
          </div>
          <h3
            className={cn(
              "mt-1.5 font-display text-[0.98rem] font-bold leading-snug",
              done && "line-through decoration-emerald-300/60"
            )}
          >
            {task.title}
          </h3>
          <p className="mt-1 text-[0.8rem] leading-relaxed text-soft">{task.why}</p>
          <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
            <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
            <p className="text-[0.76rem] leading-snug">
              <span className="font-semibold">Start here: </span>
              <span className="text-soft">{task.action}</span>
            </p>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function WeekPage() {
  const { profile, update, markActive } = useProfile();
  const path = getChosenPath(profile);
  const roadmap = getRoadmap(profile);
  const progress = getProgress(profile);
  const streak = getStreak(profile.activeDays);
  const weekKey = currentWeekKey();
  const [error, setError] = useState<string | null>(null);
  const requested = useRef<string | null>(null);

  const weeklyMutation = trpc.career.weeklyPlan.useMutation();

  const plan =
    profile.weekly && profile.weekly.weekKey === weekKey && profile.weekly.pathId === profile.chosenPathId
      ? profile.weekly
      : null;

  const generate = async () => {
    if (!path) return;
    setError(null);
    try {
      const result = await weeklyMutation.mutateAsync({
        profile: toSnapshot(profile),
        demo: profile.demo && progress.done === 0,
      });
      update(draft => ({
        ...draft,
        weekly: { plan: result, weekKey, pathId: path.id, done: [] },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not build this week's plan. Please retry.");
    }
  };

  useEffect(() => {
    if (!path || plan || requested.current === `${path.id}:${weekKey}`) return;
    requested.current = `${path.id}:${weekKey}`;
    void generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path?.id, weekKey, Boolean(plan)]);

  if (!path) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl border border-white/10 bg-white/5">
          <CalendarCheck2 className="h-7 w-7 text-amber-300" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold">Your week needs a direction</h1>
        <p className="mt-2 text-sm text-soft">
          Pick one career path first and your agent will turn it into a small, doable week.
        </p>
        <Link href="/discover" className="btn-primary mt-5 inline-flex">
          {profile.discovery ? "Choose my path" : "Start with 10 questions"}
        </Link>
      </div>
    );
  }

  if (weeklyMutation.isPending || (!plan && !error)) {
    return (
      <div className="mx-auto max-w-2xl py-4">
        <Thinking
          title="Your agent is planning the week"
          lines={[
            "Checking your next milestone…",
            "Choosing three things to learn…",
            "Finding one project step you can finish…",
            "Looking for a hackathon worth your time…",
          ]}
          cards={3}
        />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <h1 className="font-display text-xl font-bold">We couldn't build this week's plan</h1>
        <p className="mt-2 text-sm text-soft">{error}</p>
        <button type="button" onClick={generate} className="btn-primary mt-5">
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      </div>
    );
  }

  const doneCount = plan.done.length;
  const total = plan.plan.tasks.length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;
  const allDone = doneCount >= total;

  const toggle = (task: WeeklyTask) => {
    const isDone = plan.done.includes(task.id);
    update(draft => ({
      ...draft,
      weekly: draft.weekly
        ? {
            ...draft.weekly,
            done: isDone
              ? draft.weekly.done.filter(id => id !== task.id)
              : [...draft.weekly.done, task.id],
          }
        : draft.weekly,
    }));
    if (!isDone) {
      markActive();
      const willBe = doneCount + 1;
      if (willBe >= total) celebrate("big");
      else celebrate("small");
    }
  };

  const learnTasks = plan.plan.tasks.filter(t => t.kind === "learn");
  const projectTasks = plan.plan.tasks.filter(t => t.kind === "project");
  const opportunityTasks = plan.plan.tasks.filter(t => t.kind === "opportunity");
  const groups = [
    { title: "Learning", hint: "3 small skills", tasks: learnTasks },
    { title: "Project step", hint: "one finishable step", tasks: projectTasks },
    { title: "Hackathon or contest", hint: "something to explore", tasks: opportunityTasks },
  ].filter(g => g.tasks.length > 0);

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[1.8rem] border border-white/10 p-6 sm:p-8">
        <div className="hero-wash pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-amber-400/15 blur-[70px]" />

        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <span className="chip">
              <CalendarCheck2 className="h-3.5 w-3.5 text-amber-300" /> This week · AI career agent
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              {plan.plan.theme}
            </h1>
            <p className="mt-2 max-w-xl text-[0.88rem] leading-relaxed text-soft">
              {plan.plan.motivation}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.7rem] font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-3 py-1 text-amber-300 ring-1 ring-amber-300/25">
                <Flame className="h-3.5 w-3.5" /> {streak}-day streak
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-soft ring-1 ring-white/10">
                <Zap className="h-3.5 w-3.5" /> {progress.xp} XP · Level {Math.floor(progress.xp / 150) + 1}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-soft ring-1 ring-white/10">
                {path.emoji} {path.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ProgressRing
              value={percent}
              size={86}
              stroke={7}
              label={`${doneCount}/${total}`}
              sublabel="tasks"
              id="week"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <p className="text-[0.76rem] text-soft">
            {allDone
              ? "Week complete — that's a real streak you're building."
              : doneCount === 0
                ? "Start with one task. Fifteen minutes counts."
                : `${total - doneCount} left. Keep the momentum.`}
          </p>
          <button
            type="button"
            onClick={generate}
            className="btn-ghost !py-2 !text-[0.72rem]"
            disabled={weeklyMutation.isPending}
          >
            <RefreshCw className="h-3.5 w-3.5" /> New plan for this week
          </button>
        </div>
      </section>

      <AnimatePresence>
        {allDone ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card border-emerald-300/30 p-5"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-[#062318]">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-emerald-300">
                  Agent's next step
                </p>
                <p className="mt-1 text-[0.9rem] leading-relaxed">{plan.plan.nextAfterDone}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href="/roadmap" className="btn-primary !px-4 !py-2 !text-xs">
                    Tick a roadmap milestone <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link href="/agent" className="btn-ghost !px-4 !py-2 !text-xs">
                    Ask the agent what's next
                  </Link>
                </div>
              </div>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <section className="glass-card p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-400/15 text-amber-300">
            <Rocket className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-soft">
              This week's project
            </p>
            <p className="font-display text-[0.95rem] font-bold">{plan.plan.projectStep.title}</p>
          </div>
          <span className="chip max-w-full !px-3 !py-1.5 !text-[0.68rem]">
            {plan.plan.projectStep.share}
          </span>
        </div>
        <p className="mt-3 text-[0.82rem] leading-relaxed text-soft">
          {plan.plan.projectStep.detail}
        </p>
      </section>

      <div className="space-y-6">
        {groups.map(group => (
          <section key={group.title}>
            <div className="mb-2.5 flex items-baseline gap-2">
              <h2 className="font-display text-base font-bold">{group.title}</h2>
              <span className="text-[0.7rem] text-soft">{group.hint}</span>
              <span className="ml-auto text-[0.7rem] text-soft">
                {group.tasks.filter(t => plan.done.includes(t.id)).length}/{group.tasks.length}
              </span>
            </div>
            <div className="space-y-2.5">
              {group.tasks.map((task, i) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={i}
                  done={plan.done.includes(task.id)}
                  onToggle={() => toggle(task)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="text-center text-[0.7rem] text-soft">
        Plans are suggestions, not rules. Skip anything that doesn't fit your week — your agent will
        adapt.
      </p>
    </div>
  );
}
