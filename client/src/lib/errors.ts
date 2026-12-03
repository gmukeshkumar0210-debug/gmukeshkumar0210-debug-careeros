import { TRPCClientError } from "@trpc/client";

/** Turn a tRPC/network failure into a friendly line for a 15-year-old. */
export function errorMessage(error: unknown): string {
  if (error instanceof TRPCClientError) {
    const message = error.message || "";
    if (/fetch|network|failed to fetch|load failed/i.test(message)) {
      return "We couldn't reach the server. Check your internet and tap Try again.";
    }
    if (message.length > 0 && message.length < 220) return message;
  }
  if (error instanceof Error && /network|fetch/i.test(error.message)) {
    return "We couldn't reach the server. Check your internet and tap Try again.";
  }
  return "Something went wrong on our side. Your answers are saved — tap Try again.";
}

export function formatDeadline(deadline: string): string | null {
  if (!deadline) return null;
  const date = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function daysUntil(deadline: string): number | null {
  if (!deadline) return null;
  const date = new Date(`${deadline}T23:59:59`);
  if (Number.isNaN(date.getTime())) return null;
  return Math.ceil((date.getTime() - Date.now()) / 86_400_000);
}
