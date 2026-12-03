import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Bell,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Compass,
  ExternalLink,
  MapPin,
  RefreshCw,
  Sparkles,
  Trash2,
  Trophy,
} from "lucide-react";
import type { CareerPath, Opportunity, OpportunityType } from "@shared/career";
import { trpc } from "@/lib/trpc";
import { daysUntil, errorMessage, formatDeadline } from "@/lib/errors";
import {
  getChosenPath,
  getOpportunities,
  toSnapshot,
  useProfile,
} from "@/lib/profile";
import { PageHeader, SectionHeading, TypeBadge } from "@/components/kit";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/States";

const OPP_STEPS = [
  "Searching Indian hackathons and olympiads…",
  "Checking scholarships you can actually apply to…",
  "Matching eligibility to your class and stream…",
  "Finding workshops and beginner internships…",
];

const FILTERS: { value: "all" | OpportunityType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "hackathon", label: "Hackathons" },
  { value: "competition", label: "Competitions" },
  { value: "olympiad", label: "Olympiads" },
  { value: "scholarship", label: "Scholarships" },
  { value: "workshop", label: "Workshops" },
  { value: "internship", label: "Internships" },
];

export default function Opportunities() {
  const { profile, update } = useProfile();
  const path = getChosenPath(profile);
  const result = getOpportunities(profile);
  const [filter, setFilter] = useState<"all" | OpportunityType>("all");
  const [error, setError] = useState<string | null>(null);
  const requested = useRef<string | null>(null);

  // Results are saved even if the student taps another tab mid-generation.
  const mutation = trpc.career.opportunities.useMutation({
    onSuccess: (data, variables) => {
      update(p => ({
        ...p,
        opportunities: { ...p.opportunities, [variables.path.id]: data },
      }));
    },
    onError: err => {
      requested.current = null;
      setError(errorMessage(err));
    },
  });

  useEffect(() => {
    if (!path || result) return;
    if (requested.current === path.id) return;
    requested.current = path.id;
    generate(path);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path?.id, result]);

  function generate(target: CareerPath) {
    setError(null);
    mutation.mutate({
      answers: toSnapshot(profile).answers,
      path: target,
      demo: profile.demo,
    });
  }

  const reminderKey = (opportunity: Opportunity) => `${path?.id ?? ""}::${opportunity.id}`;

  const isReminded = (opportunity: Opportunity) =>
    profile.reminders.some(r => r.id === reminderKey(opportunity));

  function toggleReminder(opportunity: Opportunity) {
    const id = reminderKey(opportunity);
    update(p => {
      const exists = p.reminders.some(r => r.id === id);
      return {
        ...p,
        reminders: exists
          ? p.reminders.filter(r => r.id !== id)
          : [
              ...p.reminders,
              {
                id,
                title: opportunity.title,
                deadlineText: opportunity.deadline
                  ? formatDeadline(opportunity.deadline) ?? opportunity.deadlineText
                  : opportunity.deadlineText,
                addedAt: new Date().toISOString(),
              },
            ],
      };
    });
  }

  const items = result?.items ?? [];
  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter(item => item.type === filter)),
    [items, filter]
  );

  const availableFilters = useMemo(() => {
    const present = new Set(items.map(item => item.type));
    return FILTERS.filter(f => f.value === "all" || present.has(f.value));
  }, [items]);

  if (!profile.discovery) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader eyebrow="Block 5" title="Opportunities" subtitle="Hackathons, scholarships and workshops that fit you." />
        <div className="mt-6">
          <EmptyState
            emoji="🏆"
            title="Your matches appear here"
            text="First find your path in Discover. Then we'll match hackathons, competitions, scholarships and internships to it."
            action={
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C6CF6] px-5 py-3 text-sm font-bold text-white"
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
        <PageHeader eyebrow="Block 5" title="Opportunities" />
        <div className="mt-6">
          <EmptyState
            emoji="🧭"
            title="Pick your path first"
            text="Opportunities are matched to the career you choose, so they're actually useful."
            action={
              <Link
                href="/roadmap"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C6CF6] px-5 py-3 text-sm font-bold text-white"
              >
                Choose a path
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (error && !result) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader eyebrow="Block 5" title="Opportunities" subtitle={`Matched to ${path.title}`} />
        <div className="mt-6">
          <ErrorCard message={error} onRetry={() => generate(path)} />
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader eyebrow="Block 5" title="Opportunities" subtitle={`Finding matches for ${path.title}…`} />
        <div className="mt-6">
          <LoadingCard title="Your mentor is hunting for opportunities" steps={OPP_STEPS} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-column px-4 safe-bottom">
      <PageHeader
        eyebrow="Block 5 · opportunities"
        title="Your matches"
        subtitle={result.intro}
        action={
          <button
            type="button"
            onClick={() => generate(path)}
            disabled={mutation.isPending}
            aria-label="Refresh opportunities"
            className="rounded-full bg-white/80 p-2.5 text-primary ring-1 ring-border transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${mutation.isPending ? "animate-spin" : ""}`} />
          </button>
        }
      />

      {mutation.isPending ? (
        <p className="mt-3 rounded-xl bg-[#F3F0FF] px-3 py-2 text-[0.74rem] font-semibold text-primary">
          Refreshing matches… the list below stays until new ones arrive.
        </p>
      ) : null}

      {profile.reminders.length ? (
        <section className="mt-4 rounded-2xl border border-[#F7E1B8] bg-[#FFFBF2] p-3.5">
          <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#96630A]">
            <BellRing className="h-3.5 w-3.5" /> Your reminders ({profile.reminders.length})
          </p>
          <ul className="mt-2 space-y-1.5">
            {profile.reminders.map(reminder => (
              <li
                key={reminder.id}
                className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[0.78rem] ring-1 ring-[#F3E6C8]"
              >
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#B07B18]" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-foreground">{reminder.title}</span>
                  <span className="block text-[0.68rem] text-muted-foreground">{reminder.deadlineText}</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    update(p => ({
                      ...p,
                      reminders: p.reminders.filter(r => r.id !== reminder.id),
                    }))
                  }
                  aria-label={`Remove reminder for ${reminder.title}`}
                  className="rounded-full p-1.5 text-muted-foreground hover:bg-muted"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {availableFilters.map(f => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
            className={`shrink-0 rounded-full px-3.5 py-2 text-[0.74rem] font-bold transition ${
              filter === f.value
                ? "bg-gradient-to-r from-primary to-[#7C6CF6] text-white shadow-[0_8px_18px_-10px_rgba(91,91,214,0.9)]"
                : "bg-white/80 text-muted-foreground ring-1 ring-border"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-3">
        {filtered.map((opportunity, index) => {
          const days = daysUntil(opportunity.deadline);
          const reminded = isReminded(opportunity);
          return (
            <article
              key={opportunity.id}
              className="glass-card animate-fade-up p-4"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <TypeBadge type={opportunity.type} />
                <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {opportunity.location}
                </span>
                {days !== null && days >= 0 ? (
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[0.62rem] font-bold ${
                      days <= 14 ? "bg-[#FDE8F1] text-[#A32765]" : "bg-[#FFF2D9] text-[#96630A]"
                    }`}
                  >
                    {days === 0 ? "Closes today" : `${days} days left`}
                  </span>
                ) : null}
              </div>

              <h3 className="mt-2 text-[1rem] font-extrabold leading-snug text-foreground">
                {opportunity.title}
              </h3>
              <p className="text-[0.74rem] font-semibold text-muted-foreground">{opportunity.organizer}</p>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-foreground/85">
                {opportunity.description}
              </p>

              <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#F6F3FF] p-2.5">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <p className="text-[0.76rem] leading-snug text-primary/90">{opportunity.matchReason}</p>
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2 text-[0.74rem] sm:grid-cols-2">
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Who can apply
                  </p>
                  <p className="mt-0.5 leading-snug text-foreground/85">{opportunity.eligibility}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-wide text-muted-foreground">
                    Deadline
                  </p>
                  <p className="mt-0.5 leading-snug text-foreground/85">
                    {formatDeadline(opportunity.deadline) ? (
                      <span className="font-bold">{formatDeadline(opportunity.deadline)} · </span>
                    ) : null}
                    {opportunity.deadlineText}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleReminder(opportunity)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[0.76rem] font-bold transition active:scale-[0.98] ${
                    reminded
                      ? "bg-[#E4F6F1] text-[#127A5F] ring-1 ring-[#BDE9DA]"
                      : "bg-primary text-white shadow-[0_8px_18px_-10px_rgba(91,91,214,0.9)]"
                  }`}
                >
                  {reminded ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Reminder added
                    </>
                  ) : (
                    <>
                      <Bell className="h-3.5 w-3.5" /> Add reminder
                    </>
                  )}
                </button>
                {opportunity.link ? (
                  <a
                    href={opportunity.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[0.76rem] font-bold text-primary ring-1 ring-border"
                  >
                    Official site <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-3 rounded-2xl bg-white/70 p-5 text-center text-[0.8rem] text-muted-foreground ring-1 ring-white">
          No {filter === "all" ? "" : FILTERS.find(f => f.value === filter)?.label.toLowerCase()} in
          your list yet. Try “All”.
        </div>
      ) : null}

      <SectionHeading title="Good to know" />
      <div className="rounded-2xl bg-white/70 p-3.5 text-[0.74rem] leading-relaxed text-muted-foreground ring-1 ring-white">
        <p className="flex items-start gap-2">
          <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          Deadlines and eligibility can change every year. Always confirm on the official website
          before you apply or pay anything. A reminder here is a nudge, not a registration.
        </p>
      </div>
    </div>
  );
}
