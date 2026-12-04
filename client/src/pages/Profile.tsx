import { CheckCircle2, Copy, GraduationCap, MapPin, ShieldCheck, Sparkles, Target, UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import { maskDisplayName, usePiiMasking } from "@/lib/privacy";
import {
  flattenMilestones,
  getChosenPath,
  getFocus,
  getLevel,
  getProgress,
  getRoadmap,
  milestoneKey,
  useProfile,
} from "@/lib/profile";
import { computeReadiness, consistencyStats } from "@/lib/scoring";
import { maskPII } from "@/lib/security";
import { cn } from "@/lib/utils";

/**
 * Professional Identity pillar: a shareable summary of the journey with a
 * privacy switch that hides the student's name and contact details.
 */
export default function ProfilePage() {
  const { profile } = useProfile();
  const [masked, setMasked] = usePiiMasking();
  const [copied, setCopied] = useState(false);

  const path = getChosenPath(profile);
  const progress = getProgress(profile);
  const level = getLevel(progress.xp);
  const readiness = computeReadiness(profile);
  const consistency = consistencyStats(profile.activeDays);
  const roadmap = getRoadmap(profile);

  const completed = useMemo(() => {
    const pathId = profile.chosenPathId ?? "";
    return flattenMilestones(roadmap)
      .filter(milestone => profile.completed[milestoneKey(pathId, milestone.id)])
      .map(milestone => ({ id: milestone.id, title: milestone.title, phase: milestone.phaseTitle }));
  }, [profile.completed, profile.chosenPathId, roadmap]);

  const displayName = masked ? maskDisplayName(profile.name) : profile.name || "Student";

  const shareText = useMemo(() => {
    const lines = [
      `${displayName} — CareerOS profile`,
      path ? `Path: ${path.title} (${path.stream.name})` : "Path: still exploring",
      `Readiness: ${readiness.score}/100 · ${readiness.band}`,
      `Roadmap: ${progress.done}/${progress.total} milestones · Level ${level.level} · ${consistency.streak}-day streak`,
      completed.length ? `Completed: ${completed.map(item => item.title).join(", ")}` : "Completed: just getting started",
      `Next: ${readiness.nextAction}`,
    ];
    return masked ? maskPII(lines.join("\n")) : lines.join("\n");
  }, [displayName, path, readiness, progress, level.level, consistency.streak, completed, masked]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast.success("Profile copied", { description: masked ? "Personal details are masked." : "Ready to share." });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy", { description: "Select the text below and copy it manually." });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header className="glass-card overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 text-white">
            <UserRound className="h-6 w-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-soft">Professional identity</p>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{displayName}</h1>
            <p className="mt-1 text-sm text-soft">
              {path ? `${path.title} · ${path.stream.name}` : "Still exploring — take the discovery quiz to pick a path."}
            </p>
          </div>
          <div className="hidden rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2 text-center sm:block">
            <p className="font-display text-2xl font-extrabold text-gradient">{readiness.score}</p>
            <p className="text-[0.65rem] uppercase tracking-widest text-soft">Readiness</p>
          </div>
        </div>
      </header>

      <section aria-labelledby="identity-privacy" className="glass-card flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h2 id="identity-privacy" className="flex items-center gap-1.5 text-sm font-bold">
            <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden /> Public profile privacy
          </h2>
          <p className="mt-1 text-[0.78rem] text-soft">
            {masked
              ? "Your name and contact details are masked in the shared summary."
              : "Your name and contact details appear in the shared summary."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={masked}
          aria-labelledby="identity-privacy"
          onClick={() => setMasked(!masked)}
          className={cn(
            "relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition",
            masked ? "border-emerald-300/40 bg-emerald-400/80" : "border-white/15 bg-white/10"
          )}
        >
          <span
            aria-hidden
            className={cn(
              "inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition",
              masked ? "translate-x-5.5" : "translate-x-0.5"
            )}
          />
          <span className="sr-only">Mask personal details</span>
        </button>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section aria-labelledby="identity-stats" className="glass-card p-4">
          <h2 id="identity-stats" className="text-xs font-bold uppercase tracking-widest text-soft">Journey stats</h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-3 sm:hidden">
              <dt className="flex items-center gap-2 text-soft"><Target className="h-4 w-4" aria-hidden /> Readiness</dt>
              <dd className="font-semibold">{readiness.score}/100 · {readiness.band}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-soft"><Sparkles className="h-4 w-4" aria-hidden /> Level</dt>
              <dd className="font-semibold">{level.level} · {progress.xp} XP</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-soft"><Target className="h-4 w-4" aria-hidden /> Milestones</dt>
              <dd className="font-semibold">{progress.done}/{progress.total}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-soft"><GraduationCap className="h-4 w-4" aria-hidden /> Focus</dt>
              <dd className="font-semibold capitalize">{getFocus(profile)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-soft"><MapPin className="h-4 w-4" aria-hidden /> Streak</dt>
              <dd className="font-semibold">{consistency.streak} {consistency.streak === 1 ? "day" : "days"} · {consistency.activeThisWeek}/7 this week</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="identity-completed" className="glass-card p-4">
          <h2 id="identity-completed" className="text-xs font-bold uppercase tracking-widest text-soft">Completed steps</h2>
          {completed.length ? (
            <ul className="mt-3 space-y-1.5">
              {completed.slice(-6).map(item => (
                <li key={item.id} className="flex items-start gap-2 text-[0.8rem]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden />
                  <span>
                    <span className="font-semibold">{item.title}</span>
                    <span className="text-soft"> · {item.phase}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[0.8rem] text-soft">
              Nothing ticked yet. <Link href="/roadmap" className="font-semibold text-cyan-200 underline-offset-4 hover:underline">Open your roadmap</Link> to start.
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="identity-share" className="glass-card p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="identity-share" className="text-xs font-bold uppercase tracking-widest text-soft">Shareable summary</h2>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-1.5 text-[0.72rem] font-semibold transition hover:bg-white/5"
          >
            {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-black/25 p-3 font-mono text-[0.72rem] leading-relaxed text-soft">
          {shareText}
        </pre>
        <p className="mt-2 text-[0.7rem] text-soft">
          {masked ? "Names, emails and phone numbers are masked." : "Turn on privacy above before sharing publicly."}
        </p>
      </section>
    </div>
  );
}
