import { useEffect, useState, type ReactNode } from "react";
import { AlertCircle, Loader2, RefreshCw, Sparkles } from "lucide-react";

export function LoadingCard({
  title,
  steps,
  className = "",
}: {
  title: string;
  steps: string[];
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (steps.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex(i => (i + 1) % steps.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [steps.length]);

  return (
    <div className={`glass-card animate-fade-up p-5 ${className}`} role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white shadow-[0_10px_20px_-10px_rgba(91,91,214,0.9)]">
          <Sparkles className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">{title}</p>
          <p key={index} className="animate-fade-up text-[0.78rem] text-muted-foreground">
            {steps[index]}
          </p>
        </div>
        <Loader2 className="ml-auto h-5 w-5 shrink-0 animate-spin text-primary" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="animate-shimmer h-3 w-11/12 rounded-full" />
        <div className="animate-shimmer h-3 w-9/12 rounded-full" />
        <div className="animate-shimmer h-3 w-10/12 rounded-full" />
      </div>
    </div>
  );
}

export function ErrorCard({
  message,
  onRetry,
  retryLabel = "Try again",
  className = "",
}: {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={`animate-fade-up rounded-2xl border border-[#F6D6D6] bg-[#FFF6F6] p-5 ${className}`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C93B3B]" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#7A2222]">That didn't work — yet.</p>
          <p className="mt-1 text-[0.82rem] leading-relaxed text-[#8A4A4A]">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#7A2222] shadow-sm ring-1 ring-[#F0C9C9] transition active:scale-[0.98]"
        >
          <RefreshCw className="h-4 w-4" /> {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  emoji,
  title,
  text,
  action,
  className = "",
}: {
  emoji: string;
  title: string;
  text: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`glass-card animate-fade-up p-6 text-center ${className}`}>
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EFECFF] to-[#F7F5FF] text-2xl ring-1 ring-white">
        <span aria-hidden="true">{emoji}</span>
      </div>
      <h3 className="text-base font-extrabold text-foreground">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-xs text-[0.84rem] leading-relaxed text-muted-foreground">
        {text}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
