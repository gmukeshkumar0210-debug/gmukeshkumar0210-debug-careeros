import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Download,
  Flag,
  Loader2,
  MessageCircle,
  PartyPopper,
  Route,
  Sparkles,
  X,
} from "lucide-react";
import type { CareerPath, Milestone, Roadmap as RoadmapType } from "@shared/career";
import { trpc } from "@/lib/trpc";
import { downloadRoadmapReport } from "@/lib/report";
import { errorMessage } from "@/lib/errors";
import {
  flattenMilestones,
  getChosenPath,
  getNextMilestone,
  getProgress,
  getRoadmap,
  milestoneKey,
  toSnapshot,
  useProfile,
  type AgentNote,
} from "@/lib/profile";
import { MilestoneBadge, PageHeader, SectionHeading } from "@/components/kit";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/States";
import { ProgressRing } from "@/components/ProgressRing";

const ROADMAP_STEPS = [
  "Mapping Class 11 and 12 choices…",
  "Adding certificates worth your time…",
  "Turning skills into weekly practice…",
  "Planning your first project and portfolio…",
  "Checking backup pathways…",
];

export default function Roadmap() {
  const { profile, update } = useProfile();
  const [, setLocation] = useLocation();
  const path = getChosenPath(profile);
  const roadmap = getRoadmap(profile);
  const progress = getProgress(profile);
  const nextMilestone = getNextMilestone(profile);

  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<AgentNote | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const requested = useRef<string | null>(null);
  const lastMilestone = useRef<Milestone | null>(null);

  // Results are saved even if the student taps another tab mid-generation.
  const roadmapMutation = trpc.career.roadmap.useMutation({
    onSuccess: (data, variables) => {
      update(p => ({ ...p, roadmaps: { ...p.roadmaps, [variables.path.id]: data } }));
    },
    onError: err => {
      requested.current = null;
      setError(errorMessage(err));
    },
  });

  const nextStepMutation = trpc.career.nextStep.useMutation({
    onSuccess: data => {
      const created: AgentNote = {
        id: `note-${Date.now()}`,
        message: data.message,
        suggestions: data.suggestions,
        createdAt: new Date().toISOString(),
      };
      setNote(created);
      setNoteError(null);
      update(p => ({ ...p, notes: [...p.notes, created].slice(-12) }));
    },
    onError: err => setNoteError(errorMessage(err)),
  });

  useEffect(() => {
    if (!path || roadmap) return;
    if (requested.current === path.id) return;
    requested.current = path.id;
    generate(path);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path?.id, roadmap]);

  function generate(target: CareerPath) {
    setError(null);
    roadmapMutation.mutate({
      answers: toSnapshot(profile).answers,
      path: target,
      demo: profile.demo,
    });
  }

  function toggleMilestone(milestone: Milestone) {
    if (!path) return;
    const key = milestoneKey(path.id, milestone.id);
    const nowDone = !profile.completed[key];

    update(p => {
      const completed = { ...p.completed };
      if (completed[key]) delete completed[key];
      else completed[key] = true;
      return { ...p, completed };
    });

    if (!nowDone) {
      setNote(null);
      setNoteError(null);
      return;
    }

    lastMilestone.current = milestone;
    requestNextStep({ ...profile.completed, [key]: true }, milestone);
  }

  function requestNextStep(completed: Record<string, boolean>, milestone: Milestone) {
    if (nextStepMutation.isPending) return;
    setNoteError(null);
    nextStepMutation.mutate({
      profile: toSnapshot({ ...profile, completed }),
      completedTitle: milestone.title,
      completedDetail: milestone.detail,
    });
  }

  async function exportPdf(target: CareerPath, plan: RoadmapType) {
    setExporting(true);
    setExportError(null);
    try {
      const doneIds = flattenMilestones(plan)
        .filter(m => profile.completed[milestoneKey(target.id, m.id)])
        .map(m => m.id);
      await downloadRoadmapReport({
        name: profile.name,
        path: target,
        roadmap: plan,
        completed: doneIds,
      });
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "We couldn't create your PDF.");
    } finally {
      setExporting(false);
    }
  }

  function askAgent(question: string) {
    try {
      window.sessionStorage.setItem("careeros.pendingQuestion", question);
    } catch {
      // ignore
    }
    setLocation("/agent");
  }

  if (!profile.discovery) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader eyebrow="Block 2" title="Your roadmap" subtitle="One step at a time, nothing overwhelming." />
        <div className="mt-6">
          <EmptyState
            emoji="🧭"
            title="First, find your path"
            text="Answer 10 quick questions and CareerOS will suggest three paths that fit you. Then we'll build the step-by-step plan."
            action={
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C6CF6] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_26px_-14px_rgba(91,91,214,0.95)]"
              >
                <Compass className="h-4 w-4" /> Start Discover
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (!path) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader
          eyebrow="Block 2"
          title="Pick a path first"
          subtitle="Choose the one that feels most like you. You can always change it later."
        />
        <div className="mt-5 space-y-3">
          {profile.discovery.paths.map((option, index) => (
            <button
              key={option.id}
              type="button"
              onClick={() => update(p => ({ ...p, chosenPathId: option.id, weekly: null }))}
              className="glass-card flex w-full items-center gap-3 p-4 text-left transition active:scale-[0.99]"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1EEFF] text-xl">
                {option.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.95rem] font-bold text-foreground">{option.title}</span>
                <span className="block text-[0.74rem] text-muted-foreground">
                  {option.stream.name} · {Math.round(option.fitScore)}% match
                  {index === 0 ? " · best fit" : ""}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          ))}
        </div>
        <Link href="/" className="mt-4 block text-center text-[0.8rem] font-semibold text-primary">
          See the full path details
        </Link>
      </div>
    );
  }

  if (error && !roadmap) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader eyebrow="Block 2" title={`Roadmap for ${path.title}`} />
        <div className="mt-6">
          <ErrorCard message={error} onRetry={() => generate(path)} />
        </div>
      </div>
    );
  }

  if (!roadmap || (roadmapMutation.isPending && !roadmap)) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader eyebrow="Block 2" title={`Roadmap for ${path.title}`} subtitle="Building your step-by-step plan…" />
        <div className="mt-6">
          <LoadingCard title="Your mentor is building the plan" steps={ROADMAP_STEPS} />
        </div>
      </div>
    );
  }

  const [firstPhase, ...longPhases] = roadmap.phases;
  const milestones = flattenMilestones(roadmap);
  const allDone = milestones.length > 0 && progress.done === milestones.length;

  return (
    <div className="app-column px-4 safe-bottom">
      <PageHeader
        eyebrow="Block 2 · your roadmap"
        title={roadmap.pathTitle || path.title}
        subtitle={roadmap.overview}
        action={
          <button
            type="button"
            onClick={() => update(p => ({ ...p, chosenPathId: null }))}
            className="rounded-full bg-white/80 px-3 py-1.5 text-[0.68rem] font-bold text-muted-foreground ring-1 ring-border"
          >
            Change path
          </button>
        }
      />

      <section className="mt-4 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#3E3AAE] via-[#5B5BD6] to-[#8B7CF6] p-4 text-white shadow-[0_24px_50px_-26px_rgba(62,58,174,0.9)]">
        <div className="flex items-center gap-4">
          <div className="rounded-full bg-white/10 p-1.5 backdrop-blur">
            <ProgressRing
              percent={progress.percent}
              size={96}
              stroke={9}
              label={`${progress.done}/${progress.total}`}
              sublabel="done"
              className="[&_span]:text-white"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-white/70">
              Progress tracker
            </p>
            <p className="mt-1 text-[1.05rem] font-extrabold leading-tight">
              {allDone
                ? "You finished the whole roadmap!"
                : progress.done === 0
                  ? "Your first tick is the hardest — start small."
                  : `${progress.done} milestones down. Keep going!`}
            </p>
            {nextMilestone ? (
              <p className="mt-1.5 text-[0.78rem] leading-snug text-white/85">
                <span className="font-bold text-white">Next: </span>
                {nextMilestone.title}
              </p>
            ) : (
              <p className="mt-1.5 text-[0.78rem] text-white/85">Ask your agent what's next.</p>
            )}
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FFD8A8] to-white transition-all duration-700"
            style={{ width: `${Math.max(progress.percent, 2)}%` }}
          />
        </div>
        <button
          type="button"
          onClick={() => exportPdf(path, roadmap)}
          disabled={exporting}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/95 px-4 py-2.5 text-[0.8rem] font-bold text-primary shadow-[0_10px_22px_-14px_rgba(20,16,60,0.9)] transition active:scale-[0.99] disabled:opacity-70"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {exporting ? "Making your PDF…" : "Export PDF report"}
        </button>
        <p className="mt-1.5 text-center text-[0.66rem] text-white/75">
          A printable plan with your path, milestones, progress and backups.
        </p>
      </section>

      {exportError ? (
        <div className="mt-3 rounded-2xl border border-[#F3C9C9] bg-[#FFF5F5] px-4 py-3 text-[0.78rem] font-semibold text-[#B23A3A]">
          {exportError}
          <button
            type="button"
            onClick={() => exportPdf(path, roadmap)}
            className="ml-2 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      ) : null}

      {note ? (
        <div className="animate-pop mt-3 rounded-2xl border border-[#DCD6FF] bg-white p-4 shadow-[0_16px_34px_-22px_rgba(91,91,214,0.8)]">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-primary/80">
                Your agent suggests
              </p>
              <p className="mt-1 text-[0.85rem] leading-relaxed text-foreground/90">{note.message}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {note.suggestions.map(suggestion => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => askAgent(suggestion)}
                    className="rounded-full bg-[#F3F0FF] px-3 py-1.5 text-[0.72rem] font-semibold text-primary ring-1 ring-[#DCD6FF]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[0.66rem] text-muted-foreground">
                You decide — these are options, not homework.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNote(null)}
              aria-label="Dismiss suggestion"
              className="rounded-full p-1 text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {noteError ? (
        <div className="mt-3">
          <ErrorCard
            message={noteError}
            onRetry={() => {
              const milestone = lastMilestone.current;
              if (milestone) requestNextStep(profile.completed, milestone);
            }}
            retryLabel="Ask for a suggestion"
          />
        </div>
      ) : null}

      {allDone ? (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#CFEFE4] bg-[#F0FBF7] p-4">
          <PartyPopper className="h-6 w-6 text-[#1F8A6B]" />
          <p className="text-[0.82rem] leading-relaxed text-[#155E4B]">
            Every milestone ticked. Ask your agent what to aim for next — maybe a bigger project or a
            real internship.
          </p>
        </div>
      ) : null}

      <PhaseSection
        heading="Short-term"
        caption="Do this month"
        icon={Flag}
        phases={firstPhase ? [firstPhase] : []}
        pathId={path.id}
        completed={profile.completed}
        onToggle={toggleMilestone}
      />

      <PhaseSection
        heading="Long-term"
        caption="1–5 years"
        icon={Route}
        phases={longPhases}
        pathId={path.id}
        completed={profile.completed}
        onToggle={toggleMilestone}
      />

      <SectionHeading title="Other paths that could work" hint="Keep these as backups — they share skills." />
      <div className="space-y-2.5">
        {roadmap.alternatives.map(alt => (
          <div key={alt.title} className="glass-card p-4">
            <p className="text-[0.92rem] font-bold text-foreground">{alt.title}</p>
            <p className="mt-1 text-[0.78rem] leading-relaxed text-muted-foreground">{alt.why}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#F5F3FF] px-2 py-1 text-[0.7rem] font-semibold text-primary">
              <BookOpen className="h-3 w-3" /> {alt.stream}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl bg-gradient-to-br from-[#F3F0FF] to-white p-4 ring-1 ring-[#E2DDF8]">
        <p className="text-[0.82rem] font-semibold leading-relaxed text-foreground/85">
          {roadmap.encouragement}
        </p>
        <button
          type="button"
          onClick={() => askAgent(`I'm working on "${nextMilestone?.title ?? path.title}". What should I do this week?`)}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-[0.8rem] font-bold text-white"
        >
          <MessageCircle className="h-4 w-4" /> Ask my agent about this
        </button>
      </div>
    </div>
  );
}

function PhaseSection({
  heading,
  caption,
  icon: Icon,
  phases,
  pathId,
  completed,
  onToggle,
}: {
  heading: string;
  caption: string;
  icon: typeof Flag;
  phases: RoadmapType["phases"];
  pathId: string;
  completed: Record<string, boolean>;
  onToggle: (m: Milestone) => void;
}) {
  if (!phases.length) return null;
  return (
    <>
      <SectionHeading
        title={heading}
        hint={caption}
        right={<Icon className="h-4 w-4 text-primary/70" />}
      />
      <div className="space-y-3">
        {phases.map(phase => (
          <div key={phase.id} className="glass-card overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-2.5">
              <div>
                <p className="text-[0.9rem] font-extrabold text-foreground">{phase.title}</p>
                <p className="text-[0.68rem] font-semibold uppercase tracking-wide text-primary/70">
                  {phase.timeframe}
                </p>
              </div>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[0.64rem] font-bold text-muted-foreground">
                {phase.milestones.length} steps
              </span>
            </div>
            <p className="px-4 pt-2.5 text-[0.76rem] leading-snug text-muted-foreground">
              {phase.summary}
            </p>
            <ul className="divide-y divide-border/60 px-1 pb-1">
              {phase.milestones.map(milestone => {
                const done = Boolean(completed[milestoneKey(pathId, milestone.id)]);
                return (
                  <li key={milestone.id}>
                    <button
                      type="button"
                      onClick={() => onToggle(milestone)}
                      aria-pressed={done}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#FAF9FF]"
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                          done
                            ? "animate-pop border-[#1F8A6B] bg-[#1F8A6B] text-white"
                            : "border-[#D6D1EC] bg-white text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[0.86rem] font-bold leading-snug ${
                            done ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                        >
                          {milestone.title}
                        </span>
                        <span className="mt-0.5 block text-[0.76rem] leading-snug text-muted-foreground">
                          {milestone.detail}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <MilestoneBadge type={milestone.type} />
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[0.62rem] font-semibold text-muted-foreground">
                            <Clock className="h-2.5 w-2.5" /> {milestone.duration}
                          </span>
                          {milestone.resource ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F3FF] px-2 py-0.5 text-[0.62rem] font-semibold text-primary">
                              <BookOpen className="h-2.5 w-2.5" /> {milestone.resource}
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
