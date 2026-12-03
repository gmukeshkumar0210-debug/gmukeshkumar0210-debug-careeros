import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import * as career from "./career";

/**
 * Lightweight per-IP throttle so a single visitor cannot burn the project's
 * AI allowance in a loop. Each step of the journey is a handful of calls.
 */
const WINDOW_MS = 60_000;
const MAX_CALLS = 40;
const hits = new Map<string, { count: number; resetAt: number }>();

function allow(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 500) {
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_CALLS;
}

const aiProcedure = publicProcedure.use(async ({ ctx, next }) => {
  const request = ctx.req as { ip?: string; socket?: { remoteAddress?: string } };
  const ip = request.ip || request.socket?.remoteAddress || "unknown";
  if (!allow(ip)) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "You're going a little fast! Wait a minute, then try again.",
    });
  }
  return next();
});

const answerSchema = z.object({
  qid: z.string().max(40),
  question: z.string().max(200),
  picks: z.array(z.string().max(120)).max(6),
});

const streamSchema = z.object({
  name: z.string().max(120),
  subjects: z.string().max(300),
  note: z.string().max(400),
});

const pathSchema = z.object({
  id: z.string().max(80),
  title: z.string().max(120),
  tagline: z.string().max(300),
  emoji: z.string().max(16),
  category: z.string().max(60),
  isEmerging: z.boolean(),
  fitScore: z.number(),
  why: z.string().max(2000),
  whyPoints: z
    .array(z.object({ answer: z.string().max(400), link: z.string().max(600) }))
    .max(6),
  stream: streamSchema,
  focusSubjects: z.array(z.string().max(120)).max(8),
  skills: z.array(z.string().max(160)).max(8),
  dayInLife: z.string().max(600),
  salary: z.string().max(200),
  growth: z.string().max(600),
});

const profileSchema = z.object({
  name: z.string().max(60),
  answers: z.array(answerSchema).max(12),
  chosenPath: pathSchema.nullable(),
  completed: z
    .array(z.object({ id: z.string().max(120), title: z.string().max(240) }))
    .max(200),
  totalMilestones: z.number().max(500),
  nextMilestone: z.string().max(240),
  reminders: z
    .array(
      z.object({
        id: z.string().max(120),
        title: z.string().max(200),
        deadlineText: z.string().max(200),
        addedAt: z.string().max(40),
      })
    )
    .max(100),
});

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(4000),
});

/** Turn any upstream failure into a message the student can understand. */
function friendly(error: unknown): TRPCError {
  const raw = error instanceof Error ? error.message : String(error);
  console.error("[career router]", raw);
  const message = /exceeds single-call budget|insufficient credits|usage exhausted|rate limit/i.test(raw)
    ? "Our AI mentor is a little busy right now. Please try again in a minute."
    : /timed out|timeout/i.test(raw)
      ? "Our AI mentor took too long to answer. Please tap Try again."
      : "CareerOS couldn't finish that step. Your answers are safe — tap Try again.";
  return new TRPCError({ code: "INTERNAL_SERVER_ERROR", message });
}

export const careerRouter = router({
  discover: aiProcedure
    .input(
      z.object({
        name: z.string().max(60).default(""),
        answers: z.array(answerSchema).min(1).max(12),
        demo: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await career.discover(input.name, input.answers, input.demo);
      } catch (error) {
        throw friendly(error);
      }
    }),

  roadmap: aiProcedure
    .input(
      z.object({
        answers: z.array(answerSchema).min(1).max(12),
        path: pathSchema,
        demo: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await career.roadmap(input.answers, input.path, input.demo);
      } catch (error) {
        throw friendly(error);
      }
    }),

  opportunities: aiProcedure
    .input(
      z.object({
        answers: z.array(answerSchema).min(1).max(12),
        path: pathSchema,
        demo: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await career.opportunities(input.answers, input.path, input.demo);
      } catch (error) {
        throw friendly(error);
      }
    }),

  weeklyPlan: aiProcedure
    .input(z.object({ profile: profileSchema, demo: z.boolean().optional() }))
    .mutation(async ({ input }) => {
      try {
        return await career.weeklyPlan(input.profile, input.demo);
      } catch (error) {
        throw friendly(error);
      }
    }),

  chat: aiProcedure
    .input(
      z.object({
        profile: profileSchema,
        messages: z.array(messageSchema).min(1).max(20),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const reply = await career.chat(input.profile, input.messages);
        return { reply };
      } catch (error) {
        throw friendly(error);
      }
    }),

  nextStep: aiProcedure
    .input(
      z.object({
        profile: profileSchema,
        completedTitle: z.string().max(240),
        completedDetail: z.string().max(600),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return await career.nextStep(
          input.profile,
          input.completedTitle,
          input.completedDetail
        );
      } catch (error) {
        throw friendly(error);
      }
    }),
});
