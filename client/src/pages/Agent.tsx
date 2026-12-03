import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ArrowUpRight,
  Bot,
  CalendarRange,
  Check,
  Compass,
  Lightbulb,
  ListChecks,
  Loader2,
  MessageCircle,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  Trash2,
  Wand2,
} from "lucide-react";
import type { ChatMessage } from "@shared/career";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/errors";
import {
  currentWeekKey,
  getChosenPath,
  getNextMilestone,
  getProgress,
  getRoadmap,
  toSnapshot,
  useProfile,
} from "@/lib/profile";
import { PageHeader, SectionHeading } from "@/components/kit";
import { EmptyState, ErrorCard, LoadingCard } from "@/components/States";
import { ProgressRing } from "@/components/ProgressRing";

const WEEK_STEPS = [
  "Reading your progress so far…",
  "Choosing two skills worth your week…",
  "Designing a small project you can finish…",
  "Picking one opportunity to apply to…",
];

const STARTERS = [
  "Which stream should I pick after Class 10?",
  "What should I learn first on this path?",
  "I'm not sure I'm good enough. Help?",
  "How do I build my first project?",
];

export default function Agent() {
  const { profile, update } = useProfile();
  const path = getChosenPath(profile);
  const roadmap = getRoadmap(profile);
  const progress = getProgress(profile);
  const nextMilestone = getNextMilestone(profile);
  const weekKey = currentWeekKey();

  const [input, setInput] = useState("");
  const [chatError, setChatError] = useState<string | null>(null);
  const [weeklyError, setWeeklyError] = useState<string | null>(null);
  const pendingSent = useRef(false);

  // Results are saved even if the student taps another tab mid-generation.
  const weeklyMutation = trpc.career.weeklyPlan.useMutation({
    onSuccess: plan => {
      update(p => ({
        ...p,
        weekly: {
          plan,
          weekKey,
          pathId: p.chosenPathId ?? "",
          progress: progress.done,
        },
      }));
    },
    onError: err => setWeeklyError(errorMessage(err)),
  });

  const chatMutation = trpc.career.chat.useMutation({
    onSuccess: ({ reply }) => {
      update(p => ({
        ...p,
        chat: [...p.chat, { role: "assistant" as const, content: reply }].slice(-60),
      }));
    },
    onError: err => setChatError(errorMessage(err)),
  });

  const weekly = profile.weekly;
  const weekMatches = Boolean(
    weekly && weekly.weekKey === weekKey && weekly.pathId === (path?.id ?? "")
  );
  const freshWeekly = weekMatches && weekly ? weekly.plan : null;
  const planMatchesProgress = Boolean(weekly && weekly.progress === progress.done);

  useEffect(() => {
    if (!path || !roadmap) return;
    if (freshWeekly && planMatchesProgress) return;
    if (weeklyMutation.isPending) return;
    generateWeekly();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path?.id, roadmap?.pathTitle, freshWeekly, planMatchesProgress, weekKey]);

  useEffect(() => {
    if (pendingSent.current || !path) return;
    pendingSent.current = true;
    let pending: string | null = null;
    try {
      pending = window.sessionStorage.getItem("careeros.pendingQuestion");
      if (pending) window.sessionStorage.removeItem("careeros.pendingQuestion");
    } catch {
      // ignore
    }
    if (pending) send(pending);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path?.id]);

  function generateWeekly() {
    setWeeklyError(null);
    weeklyMutation.mutate({ profile: toSnapshot(profile), demo: profile.demo });
  }

  function send(text: string) {
    const clean = text.trim().slice(0, 2000);
    if (!clean || chatMutation.isPending) return;
    const history = [...profile.chat, { role: "user" as const, content: clean }];
    update(p => ({ ...p, chat: history.slice(-60) }));
    setInput("");
    setChatError(null);
    chatMutation.mutate({ profile: toSnapshot(profile), messages: history.slice(-10) });
  }

  function retryChat() {
    if (!profile.chat.length) return;
    setChatError(null);
    chatMutation.mutate({ profile: toSnapshot(profile), messages: profile.chat.slice(-10) });
  }

  if (!profile.discovery) {
    return (
      <div className="app-column px-4 safe-bottom">
        <PageHeader eyebrow="Block 8" title="My Agent" subtitle="Remembers your answers, path and progress." />
        <div className="mt-6">
          <EmptyState
            emoji="🤖"
            title="Your agent is waiting"
            text="Once you discover your paths, your agent builds a weekly plan and answers your career questions using your own profile."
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
        <PageHeader
          eyebrow="Block 8 · your agent"
          title={`Hi${profile.name ? ` ${profile.name}` : ""}, I'm your agent`}
          subtitle="I already know your answers. Ask me anything while you decide on a path."
          action={
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-[0_10px_22px_-12px_rgba(91,91,214,0.95)]">
              <Bot className="h-5 w-5" />
            </span>
          }
        />
        <div className="mt-4">
          <EmptyState
            emoji="🧭"
            title="This Week unlocks with a path"
            text="Pick the path that feels most like you, and I'll plan skills, a project and one opportunity for the week."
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
        <SectionHeading title="Ask me anything" hint="I'll answer using your saved answers." />
        <ChatPanel
          messages={profile.chat}
          pending={chatMutation.isPending}
          error={chatError}
          input={input}
          setInput={setInput}
          onSend={send}
          onRetry={retryChat}
          onClear={() => update(p => ({ ...p, chat: [] }))}
        />
      </div>
    );
  }

  const latestNote = profile.notes[profile.notes.length - 1];

  return (
    <div className="app-column px-4 safe-bottom">
      <PageHeader
        eyebrow="Block 8 · your agent"
        title={`Hi${profile.name ? ` ${profile.name}` : ""}, here's your week`}
        subtitle="Built from your answers, your path and the milestones you've ticked."
        action={
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-[0_10px_22px_-12px_rgba(91,91,214,0.95)]">
            <Bot className="h-5 w-5" />
          </span>
        }
      />

      <section className="mt-4 flex items-center gap-4 rounded-2xl bg-white/80 p-3.5 ring-1 ring-white backdrop-blur">
        <ProgressRing
          percent={progress.percent}
          size={66}
          stroke={7}
          label={`${progress.done}/${progress.total}`}
          sublabel="steps"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.88rem] font-extrabold text-foreground">{path.title}</p>
          <p className="mt-0.5 text-[0.72rem] leading-snug text-muted-foreground">
            {nextMilestone ? (
              <>
                <span className="font-semibold text-foreground/75">Next up: </span>
                {nextMilestone.title}
              </>
            ) : (
              "Roadmap complete — time to aim bigger."
            )}
          </p>
        </div>
        <Link
          href="/roadmap"
          className="flex shrink-0 items-center gap-1 rounded-xl bg-[#F3F0FF] px-2.5 py-2 text-[0.7rem] font-bold text-primary"
        >
          Roadmap <ArrowUpRight className="h-3 w-3" />
        </Link>
      </section>

      {latestNote ? (
        <section className="animate-fade-up mt-3 rounded-2xl border border-[#DCD6FF] bg-white p-4">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-primary/80">
                Your agent noticed
              </p>
              <p className="mt-1 text-[0.82rem] leading-relaxed text-foreground/90">
                {latestNote.message}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {latestNote.suggestions.slice(0, 3).map(suggestion => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    className="rounded-full bg-[#F3F0FF] px-3 py-1.5 text-[0.7rem] font-semibold text-primary ring-1 ring-[#DCD6FF]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                update(p => ({ ...p, notes: p.notes.filter(n => n.id !== latestNote.id) }))
              }
              aria-label="Dismiss agent note"
              className="rounded-full p-1 text-muted-foreground hover:bg-muted"
            >
              <Check className="h-4 w-4" />
            </button>
          </div>
        </section>
      ) : null}

      <SectionHeading
        title="This week"
        hint="A plan you can actually finish — not a to-do avalanche."
        right={
          <button
            type="button"
            onClick={generateWeekly}
            disabled={weeklyMutation.isPending}
            aria-label="Generate a new weekly plan"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[0.68rem] font-bold text-primary ring-1 ring-border disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${weeklyMutation.isPending ? "animate-spin" : ""}`} />
            New plan
          </button>
        }
      />

      {!roadmap ? (
        <div className="glass-card p-4 text-center">
          <p className="text-[0.86rem] font-bold text-foreground">Your roadmap comes first</p>
          <p className="mx-auto mt-1 max-w-xs text-[0.76rem] leading-relaxed text-muted-foreground">
            This Week is built around your next milestone, so it unlocks as soon as your roadmap is
            ready.
          </p>
          <Link
            href="/roadmap"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary to-[#7C6CF6] px-4 py-2.5 text-[0.78rem] font-bold text-white"
          >
            Open my roadmap <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}

      {roadmap && weeklyError ? (
        <ErrorCard message={weeklyError} onRetry={generateWeekly} />
      ) : null}

      {roadmap && !freshWeekly && !weeklyError ? (
        <LoadingCard title="Planning your week" steps={WEEK_STEPS} />
      ) : freshWeekly ? (
        <div className="animate-fade-up space-y-3">
          <div className="rounded-2xl bg-gradient-to-br from-[#3E3AAE] via-[#5B5BD6] to-[#8B7CF6] p-4 text-white shadow-[0_22px_44px_-26px_rgba(62,58,174,0.9)]">
            <p className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white/70">
              <CalendarRange className="h-3.5 w-3.5" /> Week of{" "}
              {new Date(`${weekKey}T00:00:00`).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </p>
            <p className="mt-1.5 text-[1.02rem] font-extrabold leading-snug">{freshWeekly.focus}</p>
          </div>

          <div className="glass-card p-4">
            <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-primary/80">
              <Target className="h-3.5 w-3.5" /> Skills to practise
            </p>
            <ul className="mt-2.5 space-y-2.5">
              {freshWeekly.skills.map(skill => (
                <li key={skill.title} className="rounded-xl bg-[#F8F7FF] p-3 ring-1 ring-[#EFEDFB]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.85rem] font-bold text-foreground">{skill.title}</p>
                    <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[0.62rem] font-bold text-primary ring-1 ring-border">
                      {skill.minutes} min
                    </span>
                  </div>
                  <p className="mt-1 text-[0.75rem] leading-snug text-muted-foreground">{skill.why}</p>
                  <p className="mt-1 text-[0.75rem] leading-snug text-foreground/85">
                    <span className="font-semibold">How: </span>
                    {skill.how}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card p-4">
            <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-primary/80">
              <Wand2 className="h-3.5 w-3.5" /> Small project to build
            </p>
            <h3 className="mt-1.5 text-[0.98rem] font-extrabold text-foreground">
              {freshWeekly.project.title}
            </h3>
            <p className="mt-1 text-[0.78rem] leading-relaxed text-muted-foreground">
              {freshWeekly.project.goal}
            </p>
            <ol className="mt-2.5 space-y-1.5">
              {freshWeekly.project.steps.map((rawStep, index) => {
                const step = rawStep.replace(/^\s*\d+[.)]\s*/, "");
                return (
                <li key={step} className="flex items-start gap-2 text-[0.79rem] leading-snug text-foreground/85">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[0.58rem] font-bold text-primary">
                    {index + 1}
                  </span>
                  {step}
                </li>
                );
              })}
            </ol>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[0.68rem] font-semibold">
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                ⏱ {freshWeekly.project.timeNeeded}
              </span>
              <span className="rounded-full bg-[#E4F6F1] px-2.5 py-1 text-[#127A5F]">
                Share: {freshWeekly.project.share}
              </span>
            </div>
          </div>

          <div className="glass-card p-4">
            <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-primary/80">
              <ListChecks className="h-3.5 w-3.5" /> One opportunity to apply for
            </p>
            <h3 className="mt-1.5 text-[0.95rem] font-extrabold text-foreground">
              {freshWeekly.opportunity.title}
            </h3>
            <p className="mt-1 text-[0.78rem] leading-relaxed text-muted-foreground">
              {freshWeekly.opportunity.why}
            </p>
            <p className="mt-2 rounded-xl bg-[#FFFBF2] p-2.5 text-[0.76rem] leading-snug text-[#7A5208] ring-1 ring-[#F7E1B8]">
              <span className="font-bold">First action: </span>
              {freshWeekly.opportunity.action}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[0.7rem] font-semibold text-muted-foreground">
                {freshWeekly.opportunity.deadline}
              </span>
              <Link
                href="/opportunities"
                className="inline-flex items-center gap-1 text-[0.72rem] font-bold text-primary"
              >
                See matches <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <p className="rounded-2xl bg-[#F3F0FF] p-3.5 text-[0.8rem] font-semibold leading-relaxed text-primary/90">
            {freshWeekly.encouragement}
          </p>
        </div>
      ) : null}

      {weeklyMutation.isPending && freshWeekly ? (
        <p className="mt-2 text-center text-[0.7rem] text-muted-foreground">
          Updating your plan with your latest progress…
        </p>
      ) : null}

      <SectionHeading
        title="Ask me anything"
        hint="I answer using your saved answers, path and progress."
      />
      <ChatPanel
        messages={profile.chat}
        pending={chatMutation.isPending}
        error={chatError}
        input={input}
        setInput={setInput}
        onSend={send}
        onRetry={retryChat}
        onClear={() => update(p => ({ ...p, chat: [] }))}
      />

      <p className="mt-3 flex items-start gap-2 px-1 text-[0.68rem] leading-relaxed text-muted-foreground">
        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
        Your agent suggests, you decide. Everything here is saved on this device only — clear it
        anytime from Discover.
      </p>
    </div>
  );
}

function ChatPanel({
  messages,
  pending,
  error,
  input,
  setInput,
  onSend,
  onRetry,
  onClear,
}: {
  messages: ChatMessage[];
  pending: boolean;
  error: string | null;
  input: string;
  setInput: (value: string) => void;
  onSend: (text: string) => void;
  onRetry: () => void;
  onClear: () => void;
}) {
  const endRef = useRef<HTMLDivElement | null>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    // Don't jump the page on first paint — only follow new messages.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages.length, pending, error]);

  return (
    <div className="glass-card flex flex-col overflow-hidden">
      {messages.length > 0 ? (
        <div className="flex justify-end border-b border-border/60 px-3 py-1.5">
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[0.66rem] font-semibold text-muted-foreground hover:bg-muted"
          >
            <Trash2 className="h-3 w-3" /> Clear chat
          </button>
        </div>
      ) : null}
      <div className="max-h-[26rem] min-h-[9rem] space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F0FF]">
              <MessageCircle className="h-5 w-5 text-primary" />
            </div>
            <p className="text-[0.84rem] font-bold text-foreground">No question is too small.</p>
            <p className="mx-auto mt-1 max-w-xs text-[0.76rem] leading-relaxed text-muted-foreground">
              Ask about streams, skills, money, parents' worries or what to do this weekend.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {STARTERS.map(starter => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => onSend(starter)}
                  className="rounded-full bg-white px-3 py-1.5 text-[0.7rem] font-semibold text-primary ring-1 ring-[#DCD6FF] transition hover:bg-[#F7F5FF]"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={`${index}-${message.content.slice(0, 12)}`}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" ? (
                <span className="mr-2 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
              ) : null}
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[0.82rem] leading-relaxed ${
                  message.role === "user"
                    ? "rounded-br-md bg-gradient-to-br from-primary to-[#7C6CF6] text-white"
                    : "rounded-bl-md bg-[#F7F5FF] text-foreground/90 ring-1 ring-[#ECE8FA]"
                }`}
              >
                <ChatText text={message.content} />
              </div>
            </div>
          ))
        )}

        {pending ? (
          <div className="flex items-center gap-2 text-[0.74rem] font-semibold text-muted-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3F0FF]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            </span>
            Mentor is typing…
          </div>
        ) : null}

        {error ? <ErrorCard message={error} onRetry={onRetry} retryLabel="Send again" /> : null}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={event => {
          event.preventDefault();
          onSend(input);
        }}
        className="flex items-end gap-2 border-t border-border/70 bg-white/70 p-2.5"
      >
        <label htmlFor="agent-input" className="sr-only">
          Ask your career agent
        </label>
        <textarea
          id="agent-input"
          value={input}
          onChange={event => setInput(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSend(input);
            }
          }}
          rows={1}
          maxLength={2000}
          placeholder="Ask about streams, skills, money…"
          className="max-h-28 min-h-[2.6rem] flex-1 resize-none rounded-xl border border-input bg-white px-3 py-2.5 text-[0.85rem] outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
        <button
          type="submit"
          disabled={!input.trim() || pending}
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[#7C6CF6] text-white shadow-[0_8px_18px_-10px_rgba(91,91,214,0.95)] transition enabled:active:scale-95 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

/** Tiny markdown-lite renderer: bullets and **bold**, no raw HTML. */
function ChatText({ text }: { text: string }) {
  const lines = text.split("\n").filter((line, i, all) => line.trim() || i < all.length - 1);
  return (
    <div className="space-y-1">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className="h-1" />;
        const bullet = /^[-*•]\s+/.test(trimmed);
        const content = bullet ? trimmed.replace(/^[-*•]\s+/, "") : trimmed;
        return (
          <p key={index} className={bullet ? "flex gap-1.5" : undefined}>
            {bullet ? <span className="text-primary">•</span> : null}
            <span>{renderBold(content)}</span>
          </p>
        );
      })}
    </div>
  );
}

function renderBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index} className="font-bold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    )
  );
}
