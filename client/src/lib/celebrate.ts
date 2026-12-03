import confetti from "canvas-confetti";

const COLORS = ["#8B5CF6", "#22D3EE", "#FBBF24", "#F472B6", "#A78BFA", "#FFFFFF"];

/** Confetti burst that respects the student's reduced-motion setting. */
export function celebrate(level: "small" | "big" = "small") {
  if (typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  if (level === "small") {
    confetti({
      particleCount: 70,
      spread: 62,
      startVelocity: 34,
      origin: { x: 0.5, y: 0.72 },
      colors: COLORS,
      scalar: 0.9,
      disableForReducedMotion: true,
    });
    return;
  }

  const end = Date.now() + 1200;
  const frame = () => {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 60,
      origin: { x: 0 },
      colors: COLORS,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 60,
      origin: { x: 1 },
      colors: COLORS,
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  confetti({
    particleCount: 140,
    spread: 100,
    startVelocity: 45,
    origin: { x: 0.5, y: 0.6 },
    colors: COLORS,
    disableForReducedMotion: true,
  });
}
