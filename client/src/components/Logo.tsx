import { useId } from "react";
import { cn } from "@/lib/utils";

/** Four-point compass star used as the "O" in the wordmark. */
export function CompassStar({ className }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("h-[0.95em] w-[0.95em]", className)}
      fill="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset="0.55" stopColor="#A78BFA" />
          <stop offset="1" stopColor="#FBBF24" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.5c.6 5.1 3.9 8.4 9 9-5.1.6-8.4 3.9-9 9-.6-5.1-3.9-8.4-9-9 5.1-.6 8.4-3.9 9-9Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display inline-flex items-center text-[1.15rem] font-extrabold tracking-tight",
        className
      )}
    >
      Career
      <CompassStar className="mx-[0.04em] animate-spin-slow" />
      S
    </span>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid h-10 w-10 place-items-center rounded-2xl border border-white/15 bg-gradient-to-br from-violet-500/90 via-fuchsia-500/70 to-cyan-400/80 text-white shadow-[0_10px_30px_-10px_rgba(139,92,246,0.9)]",
        className
      )}
    >
      <CompassStar className="h-5 w-5 [&_path]:fill-white" />
    </span>
  );
}
