import type { ReactNode } from "react";
import type { MilestoneType, OpportunityType } from "@shared/career";

/** Four-point compass star — used in the wordmark and section accents. */
export function StarMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="star-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C6CF6" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.6c.5 4.6 2.2 6.9 6.4 7.6-4.2.7-5.9 3-6.4 7.6-.5-4.6-2.2-6.9-6.4-7.6 4.2-.7 5.9-3 6.4-7.6Z"
        fill="url(#star-grad)"
      />
      <path
        d="M18.6 13.6c.3 2.6 1.2 3.9 3.6 4.3-2.4.4-3.3 1.7-3.6 4.3-.3-2.6-1.2-3.9-3.6-4.3 2.4-.4 3.3-1.7 3.6-4.3Z"
        fill="#A78BFA"
        opacity="0.85"
      />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-extrabold tracking-tight ${className}`}>
      <span className="text-gradient">Career</span>
      <StarMark className="h-[1.05em] w-[1.05em] translate-y-[0.06em]" />
      <span className="text-gradient">S</span>
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex items-start justify-between gap-3 pt-5">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-primary/70">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-[1.55rem] font-extrabold leading-[1.15] tracking-tight text-foreground">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 text-[0.86rem] leading-relaxed text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function SectionHeading({
  title,
  hint,
  right,
}: {
  title: string;
  hint?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-2.5 mt-6 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-[1.02rem] font-extrabold tracking-tight text-foreground">{title}</h2>
        {hint ? <p className="mt-0.5 text-[0.78rem] text-muted-foreground">{hint}</p> : null}
      </div>
      {right}
    </div>
  );
}

const OPPORTUNITY_STYLES: Record<OpportunityType, { label: string; className: string }> = {
  hackathon: { label: "Hackathon", className: "bg-[#ECE9FF] text-[#4A46C9]" },
  competition: { label: "Competition", className: "bg-[#E4F6F1] text-[#127A5F]" },
  scholarship: { label: "Scholarship", className: "bg-[#FFF2D9] text-[#96630A]" },
  workshop: { label: "Workshop", className: "bg-[#E8F0FF] text-[#2A4FA8]" },
  internship: { label: "Internship", className: "bg-[#FDE8F1] text-[#A32765]" },
  olympiad: { label: "Olympiad", className: "bg-[#EEF1F6] text-[#45516B]" },
};

const MILESTONE_STYLES: Record<MilestoneType, { label: string; className: string }> = {
  qualification: { label: "Qualification", className: "bg-[#ECE9FF] text-[#4A46C9]" },
  certification: { label: "Certificate", className: "bg-[#E4F6F1] text-[#127A5F]" },
  skill: { label: "Skill", className: "bg-[#E8F0FF] text-[#2A4FA8]" },
  project: { label: "Project", className: "bg-[#FDE8F1] text-[#A32765]" },
  experience: { label: "Experience", className: "bg-[#FFF2D9] text-[#96630A]" },
  exam: { label: "Exam", className: "bg-[#EEF1F6] text-[#45516B]" },
};

export function TypeBadge({ type }: { type: OpportunityType }) {
  const style = OPPORTUNITY_STYLES[type] ?? OPPORTUNITY_STYLES.competition;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-wide ${style.className}`}
    >
      {style.label}
    </span>
  );
}

export function MilestoneBadge({ type }: { type: MilestoneType }) {
  const style = MILESTONE_STYLES[type] ?? MILESTONE_STYLES.skill;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide ${style.className}`}
    >
      {style.label}
    </span>
  );
}

export function EmergingBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#5B5BD6] to-[#A78BFA] px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wide text-white shadow-[0_6px_14px_-8px_rgba(91,91,214,0.9)]">
      <span aria-hidden="true">✦</span> Emerging field
    </span>
  );
}
