import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const PHRASES = [
  "Reading your answers…",
  "Matching your strengths…",
  "Checking Indian streams after Class 10…",
  "Finding paths that actually fit you…",
  "Writing your next step…",
];

/** The "AI is thinking" state: orbiting spark, cycling lines, shimmer cards. */
export function Thinking({
  title = "Your mentor is thinking",
  lines = PHRASES,
  cards = 3,
  className,
}: {
  title?: string;
  lines?: string[];
  cards?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex(i => (i + 1) % lines.length), 2200);
    return () => clearInterval(timer);
  }, [lines.length]);

  return (
    <div className={cn("space-y-4", className)} aria-live="polite">
      <div className="glass-card flex items-center gap-4 rounded-3xl p-5">
        <div className="relative grid h-14 w-14 shrink-0 place-items-center">
          <motion.span
            className="absolute inset-0 rounded-full border border-dashed border-violet-300/40"
            animate={{ rotate: 360 }}
            transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
          />
          <motion.span
            className="absolute inset-1.5 rounded-full bg-gradient-to-br from-violet-500/40 to-cyan-400/30 blur-md"
            animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <Sparkles className="relative h-6 w-6 text-violet-200" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-bold">{title}</p>
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="truncate text-xs text-soft"
          >
            {lines[index]}
          </motion.p>
        </div>
        <div className="ml-auto flex gap-1">
          {[0, 1, 2].map(i => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-violet-300"
              animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>

      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="glass-card space-y-3 p-5" aria-hidden="true">
          <div className="shimmer h-5 w-2/5 rounded-full" />
          <div className="shimmer h-3 w-11/12 rounded-full" />
          <div className="shimmer h-3 w-9/12 rounded-full" />
          <div className="flex gap-2 pt-2">
            <div className="shimmer h-7 w-20 rounded-full" />
            <div className="shimmer h-7 w-24 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Small skeleton block for inline loading. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("shimmer rounded-xl", className)} aria-hidden="true" />;
}
