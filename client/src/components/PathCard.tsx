import { useState } from "react";
import {
  Briefcase,
  ChevronDown,
  GraduationCap,
  Layers,
  Sparkles,
  Sun,
  TrendingUp,
} from "lucide-react";
import type { CareerPath } from "@shared/career";
import { EmergingBadge } from "@/components/kit";
import { ProgressRing } from "@/components/ProgressRing";

type Props = {
  path: CareerPath;
  index: number;
  selected: boolean;
  onChoose: () => void;
  onOpen: () => void;
};

export function PathCard({ path, index, selected, onChoose, onOpen }: Props) {
  const [expanded, setExpanded] = useState(false);
  const rankLabel = ["Best fit", "Strong fit", "Worth exploring"][index] ?? "Good fit";

  return (
    <article
      className={`glass-card animate-fade-up relative overflow-hidden p-4 transition-shadow ${
        selected ? "ring-2 ring-primary/70 shadow-[0_18px_40px_-20px_rgba(91,91,214,0.8)]" : ""
      }`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-[#EFECFF] to-transparent"
        aria-hidden="true"
      />

      <div className="relative flex items-start gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F1EEFF] to-white text-2xl ring-1 ring-white"
          aria-hidden="true"
        >
          {path.emoji || "✨"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-primary/70">
            {rankLabel}
          </p>
          <h3 className="text-[1.08rem] font-extrabold leading-tight text-foreground">
            {path.title}
          </h3>
          <p className="mt-0.5 text-[0.78rem] leading-snug text-muted-foreground">{path.tagline}</p>
        </div>
        <ProgressRing
          percent={path.fitScore}
          size={62}
          stroke={7}
          label={`${Math.round(path.fitScore)}`}
          sublabel="match"
          className="shrink-0"
        />
      </div>

      <div className="relative mt-3 flex flex-wrap items-center gap-2">
        {path.isEmerging ? <EmergingBadge /> : null}
        <span className="rounded-full bg-muted px-2.5 py-1 text-[0.64rem] font-semibold text-muted-foreground">
          {path.category}
        </span>
      </div>

      <p className="relative mt-3 text-[0.86rem] leading-relaxed text-foreground/90">{path.why}</p>

      <div className="relative mt-3 space-y-2">
        {path.whyPoints.slice(0, 3).map((point, i) => (
          <div key={i} className="rounded-xl bg-[#F8F7FF] p-2.5 ring-1 ring-[#EFEDFB]">
            <p className="text-[0.72rem] font-semibold text-primary/80">
              You said “{point.answer}”
            </p>
            <p className="mt-0.5 text-[0.78rem] leading-snug text-foreground/85">{point.link}</p>
          </div>
        ))}
      </div>

      <div className="relative mt-3 rounded-xl border border-[#DCD6FF] bg-gradient-to-br from-[#F3F0FF] to-white p-3">
        <div className="flex items-center gap-1.5 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-primary/80">
          <GraduationCap className="h-3.5 w-3.5" /> Choose after Class 10
        </div>
        <p className="mt-1 text-[0.95rem] font-extrabold text-foreground">{path.stream.name}</p>
        <p className="text-[0.78rem] text-foreground/80">{path.stream.subjects}</p>
        <p className="mt-1 text-[0.74rem] leading-snug text-muted-foreground">{path.stream.note}</p>
      </div>

      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        aria-expanded={expanded}
        className="relative mt-3 flex w-full items-center justify-between rounded-xl px-1 py-2 text-[0.8rem] font-bold text-primary"
      >
        {expanded ? "Hide the details" : "Skills, a day in the life, pay"}
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded ? (
        <div className="animate-fade-up relative space-y-3 pb-1">
          <Detail icon={Layers} title="Subjects to strengthen now" items={path.focusSubjects} />
          <Detail icon={Sparkles} title="Skills to start this year" items={path.skills} />
          <div className="flex gap-2 text-[0.8rem] leading-snug text-foreground/85">
            <Sun className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
            <p>
              <span className="font-bold">A normal day: </span>
              {path.dayInLife}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-[#F8F7FF] p-2.5">
              <p className="flex items-center gap-1 text-[0.64rem] font-bold uppercase tracking-wide text-muted-foreground">
                <Briefcase className="h-3 w-3" /> Pay to expect
              </p>
              <p className="mt-0.5 text-[0.8rem] font-semibold text-foreground">{path.salary}</p>
            </div>
            <div className="rounded-xl bg-[#F8F7FF] p-2.5">
              <p className="flex items-center gap-1 text-[0.64rem] font-bold uppercase tracking-wide text-muted-foreground">
                <TrendingUp className="h-3 w-3" /> Where it's going
              </p>
              <p className="mt-0.5 text-[0.8rem] font-semibold text-foreground">{path.growth}</p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="relative mt-3">
        {selected ? (
          <button
            type="button"
            onClick={onOpen}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1F8A6B] to-[#2FBF9B] px-4 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(47,191,155,0.9)] transition active:scale-[0.99]"
          >
            Selected — open my roadmap
          </button>
        ) : (
          <button
            type="button"
            onClick={onChoose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C6CF6] px-4 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(91,91,214,0.95)] transition active:scale-[0.99]"
          >
            Choose this path
          </button>
        )}
      </div>
    </article>
  );
}

function Detail({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof Layers;
  title: string;
  items: string[];
}) {
  if (!items.length) return null;
  return (
    <div>
      <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {title}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.map(item => (
          <span
            key={item}
            className="rounded-lg bg-white px-2.5 py-1 text-[0.74rem] font-medium text-foreground/85 ring-1 ring-border"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
