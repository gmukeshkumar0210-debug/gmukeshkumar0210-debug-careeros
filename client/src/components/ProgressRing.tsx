import { useId } from "react";

type Props = {
  percent: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  className?: string;
};

/** Glowing gradient progress ring — a signature element of the Starlit theme. */
export function ProgressRing({
  percent,
  size = 108,
  stroke = 9,
  label,
  sublabel,
  className = "",
}: Props) {
  const gradientId = useId();
  const glowId = useId();
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label ?? "Progress"}: ${Math.round(clamped)} percent`}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5B5BD6" />
            <stop offset="55%" stopColor="#7C6CF6" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
          <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#ECE9FB" strokeWidth={stroke} />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          filter={`url(#${glowId})`}
          style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span
          className="font-extrabold leading-none text-foreground"
          style={{ fontSize: size * 0.24 }}
        >
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel ? (
          <span
            className="mt-1 font-semibold uppercase tracking-wider text-muted-foreground"
            style={{ fontSize: Math.max(8, size * 0.085) }}
          >
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
