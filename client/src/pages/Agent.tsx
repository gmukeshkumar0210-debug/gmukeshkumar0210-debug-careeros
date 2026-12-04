import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Compass,
  Eraser,
  MessageCircleHeart,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { CompassStar } from "@/components/Logo";
import { isPiiMaskingEnabled } from "@/lib/privacy";
import { getChosenPath, getLevel, getProgress, toSnapshot, useProfile } from "@/lib/profile";
import {
  detectPromptInjection,
  maskPII,
  MAX_CHAT_LENGTH,
  recordSecurityEvent,
  sanitizeInput,
} from "@/lib/security";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { ChatMessage } from "@shared/career";

const CHIPS = [
  "Which stream should I pick?",
  "What project can I build?",
  "How do I get my first job?",
  "What should I learn this month?",
  "Is maths really needed for my path?",
];

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 px-1 py-1.5">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-violet-300"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}

function Bubble({ message, streaming }: { message: ChatMessage; streaming?: boolean }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn("flex items-end gap-2.5", isUser && "flex-row-reverse")}
    >
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-xl border",
          isUser
            ? "border-violet-300/30 bg-violet-500/25"
            : "border-cyan-300/25 bg-gradient-to-br from-cyan-400/25 to-violet-500/25"
        )}
      >
        {isUser ? <User className="h-4 w-4 text-violet-200" /> : <CompassStar className="h-4 w-4" />}
      </span>
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[0.86rem] leading-relaxed sm:max-w-[75%]",
          isUser
            ? "rounded-br-md bg-gradient-to-br from-violet-600 to-violet-500 text-white shadow-[0_10px_26px_-14px_rgba(139,92,246,0.9)]"
            : "rounded-bl-md border border-white/10 bg-white/[0.06] text-foreground"
        )}
      >
        {message.content}
        {streaming ? <span className="ml-0.5 inline-block h-4 w-[2px] animate-caret bg-violet-300 align-middle" /> : null}
      </div>
    </motion.div>
  );
}

export default function AgentPage() {
  const { profile, update, markActive } = useProfile();
  const path = getChosenPath(profile);
  const progress = getProgress(profile);
  const level = getLevel(progress.xp);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState<{ full: string; shown: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const chat = trpc.career.chat.useMutation();

  const history = profile.chat;

  const greeting = useMemo(() => {
    if (!history.length) {
      return path
        ? `Hi ${profile.name || "there"}! I remember you chose ${path.title} and you're ${progress.done} steps into the roadmap. What would you like to figure out today?`
        : `Hi ${profile.name || "there"}! I'm your career agent. I can help with streams, skills, projects, hackathons or your first job. What's on your mind?`;
    }
    return null;
  }, [history.length, path, profile.name, progress.done]);

  const messages = useMemo<ChatMessage[]>(() => {
    const list = [...history];
    if (greeting) list.unshift({ role: "assistant", content: greeting });
    return list;
  }, [history, greeting]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, streaming?.shown, chat.isPending]);

  // Reveal the answer progressively, like a stream.
  useEffect(() => {
    if (!streaming) return;
    if (streaming.shown >= streaming.full.length) {
      const full = streaming.full;
      update(draft => ({ ...draft, chat: [...draft.chat, { role: "assistant", content: full }] }));
      setStreaming(null);
      return;
    }
    const timer = setTimeout(() => {
      setStreaming(prev =>
        prev ? { ...prev, shown: Math.min(prev.full.length, prev.shown + 3) } : prev
      );
    }, 16);
    return () => clearTimeout(timer);
  }, [streaming, update]);

  const send = async (text: string) => {
    const content = sanitizeInput(text, MAX_CHAT_LENGTH);
    if (!content || chat.isPending || streaming) return;
    setError(null);
    const scan = detectPromptInjection(text);
    if (scan.blocked) {
      recordSecurityEvent("prompt-injection", `Agent chat: ${scan.matches.join(", ")}`);
      toast.error("Message blocked", {
        description: "That looks like a prompt-injection attempt. Try a normal career question instead.",
      });
      return;
    }
    setInput("");
    // Privacy switch: mask emails/phone numbers before they reach the server.
    const outgoing = isPiiMaskingEnabled() ? maskPII(content) : content;
    if (outgoing !== content) {
      recordSecurityEvent("pii-masked", "Agent chat: contact details masked");
    }
    const nextHistory: ChatMessage[] = [...history, { role: "user", content: outgoing }];
    update(draft => ({ ...draft, chat: nextHistory }));
    markActive();

    try {
      const { reply } = await chat.mutateAsync({
        profile: toSnapshot(profile),
        messages: nextHistory.slice(-12),
      });
      setStreaming({ full: reply, shown: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The agent didn't answer. Please try again.");
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-13.5rem)] max-w-3xl flex-col lg:h-[calc(100dvh-7.5rem)]">
      <header className="glass-card flex items-center gap-3 p-3.5">
        <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400">
          <CompassStar className="h-5 w-5" />
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0a0b24] bg-emerald-400" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-bold">Mentor · your career agent</p>
          <p className="truncate text-[0.7rem] text-soft">
            {path ? `Remembers ${path.title}` : "Ask about streams, skills or projects"} · Level{" "}
            {level.level}
          </p>
        </div>
        {history.length ? (
          <button
            type="button"
            onClick={() => update(draft => ({ ...draft, chat: [] }))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-2.5 py-1.5 text-[0.68rem] font-semibold text-soft hover:text-foreground"
          >
            <Eraser className="h-3.5 w-3.5" /> Clear
          </button>
        ) : null}
      </header>

      <div
        ref={scrollRef}
        className="no-scrollbar mt-3 flex-1 space-y-3 overflow-y-auto rounded-3xl px-1 py-2"
        aria-live="polite"
      >
        {messages.map((message, i) => (
          <Bubble key={i} message={message} />
        ))}

        {chat.isPending ? (
          <div className="flex items-end gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl border border-cyan-300/25 bg-gradient-to-br from-cyan-400/25 to-violet-500/25">
              <CompassStar className="h-4 w-4" />
            </span>
            <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.06] px-3">
              <TypingDots />
            </div>
          </div>
        ) : null}

        {streaming ? (
          <Bubble
            message={{ role: "assistant", content: streaming.full.slice(0, streaming.shown) }}
            streaming
          />
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-[0.8rem]">
            <p className="font-semibold text-rose-200">{error}</p>
            <button
              type="button"
              onClick={() => {
                const last = history.filter(m => m.role === "user").at(-1);
                if (last) {
                  update(draft => ({ ...draft, chat: draft.chat.slice(0, -1) }));
                  void send(last.content);
                }
              }}
              className="mt-2 text-xs font-bold text-rose-100 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        ) : null}

        {messages.length <= 1 && !chat.isPending ? (
          <div className="pt-2">
            <p className="mb-2 flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-soft">
              <Sparkles className="h-3 w-3 text-violet-300" /> Try asking
            </p>
            <div className="flex flex-wrap gap-2">
              {CHIPS.map(chip => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => send(chip)}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-2 text-[0.76rem] font-medium text-soft transition hover:border-violet-300/40 hover:text-foreground"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {!path ? (
        <div className="mt-2 flex items-center gap-2 rounded-2xl border border-violet-300/20 bg-violet-500/10 px-3 py-2 text-[0.72rem] text-soft">
          <Compass className="h-3.5 w-3.5 shrink-0 text-violet-300" />
          <span className="flex-1">Pick a path and my answers get sharper.</span>
          <Link href="/discover" className="font-bold text-violet-200">
            Discover →
          </Link>
        </div>
      ) : null}

      <form
        onSubmit={e => {
          e.preventDefault();
          void send(input);
        }}
        className="glass-strong mt-3 flex items-end gap-2 rounded-3xl p-2"
      >
        <textarea
          value={input}
          onChange={e => setInput(e.target.value.slice(0, MAX_CHAT_LENGTH))}
          maxLength={MAX_CHAT_LENGTH}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(input);
            }
          }}
          rows={1}
          placeholder="Ask about streams, projects or jobs…"
          className="field-sizing-content max-h-32 min-h-[2.75rem] flex-1 resize-none bg-transparent px-3 py-3 text-[0.86rem] outline-none placeholder:text-soft"
          aria-label="Message the career agent"
        />
        <button
          type="submit"
          disabled={!input.trim() || chat.isPending || Boolean(streaming)}
          aria-label="Send"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-[0_10px_26px_-12px_rgba(139,92,246,0.9)] transition disabled:opacity-40"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </form>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[0.64rem] text-soft">
        <MessageCircleHeart className="h-3 w-3" />
        The agent suggests. You decide. Chat history stays in this browser.
      </p>
    </div>
  );
}
