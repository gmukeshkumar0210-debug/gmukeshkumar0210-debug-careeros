/**
 * CareerOS readiness scoring.
 *
 * All scores are deterministic functions of the persisted profile, so the
 * dashboard, roadmap, resume snapshot and AI agent always agree after any
 * lesson, project or path change.
 */
import { flattenMilestones, getProgress, getRoadmap, getStreak, milestoneKey, todayKey } from "./profile";
import type { Profile } from "./profile";

/** Points contributed by each part of the journey (must total 100). */
export const READINESS_WEIGHTS = {
  discovery: 25,
  roadmap: 45,
  weekly: 20,
  consistency: 10,
} as const;

/** Number of consecutive active days that earns full consistency points. */
export const CONSISTENCY_TARGET_DAYS = 14;

/** Days considered when measuring weekly consistency. */
export const CONSISTENCY_WINDOW_DAYS = 7;

export type ReadinessBreakdown = {
  discovery: number;
  roadmap: number;
  weekly: number;
  consistency: number;
};

export type Readiness = {
  /** 0–100 rounded score. */
  score: number;
  breakdown: ReadinessBreakdown;
  /** Short label for the current band. */
  band: "Exploring" | "Building" | "Interview-ready";
  /** One concrete next action for the student. */
  nextAction: string;
};

/**
 * Count active days inside the trailing window (today included).
 *
 * @param activeDays ISO `YYYY-MM-DD` days on which the student did something.
 * @param windowDays Size of the trailing window.
 * @param now Reference date.
 * @returns Number of active days within the window.
 */
export function activeDaysInWindow(activeDays: string[], windowDays = CONSISTENCY_WINDOW_DAYS, now = new Date()): number {
  const days = new Set(activeDays);
  let count = 0;
  for (let i = 0; i < windowDays; i += 1) {
    const cursor = new Date(now);
    cursor.setDate(cursor.getDate() - i);
    if (days.has(todayKey(cursor))) count += 1;
  }
  return count;
}

/** Readiness per profile object; profiles are immutable snapshots. */
const readinessCache = new WeakMap<Profile, Readiness>();

/**
 * Compute the student's readiness score.
 *
 * Discovery contributes up to 25 points (path chosen), roadmap up to 45
 * (completed milestones), weekly plan up to 20 (tasks done) and consistency up
 * to 10 (active days in the last week).
 *
 * @param profile Current profile snapshot.
 * @returns Score, per-area breakdown, band and next action.
 */
export function computeReadiness(profile: Profile): Readiness {
  const cached = readinessCache.get(profile);
  if (cached) return cached;
  const discovery = profile.chosenPathId ? READINESS_WEIGHTS.discovery : 0;

  const progress = getProgress(profile);
  const roadmap = progress.total
    ? Math.round((progress.done / progress.total) * READINESS_WEIGHTS.roadmap)
    : 0;

  const weeklyTasks = profile.weekly?.plan.tasks ?? [];
  // One Set per evaluation: every "is this task done?" check is O(1).
  const doneTasks = new Set(profile.weekly?.done ?? []);
  let weeklyDone = 0;
  for (const task of weeklyTasks) if (doneTasks.has(task.id)) weeklyDone += 1;
  const weekly = weeklyTasks.length
    ? Math.round((weeklyDone / weeklyTasks.length) * READINESS_WEIGHTS.weekly)
    : 0;

  const active = activeDaysInWindow(profile.activeDays);
  const consistency = Math.round(
    Math.min(1, active / Math.min(CONSISTENCY_TARGET_DAYS, CONSISTENCY_WINDOW_DAYS)) *
      READINESS_WEIGHTS.consistency
  );

  const score = Math.max(0, Math.min(100, discovery + roadmap + weekly + consistency));
  const band: Readiness["band"] =
    score >= 70 ? "Interview-ready" : score >= 35 ? "Building" : "Exploring";

  const readiness: Readiness = {
    score,
    breakdown: { discovery, roadmap, weekly, consistency },
    band,
    nextAction: nextActionFor(profile),
  };
  readinessCache.set(profile, readiness);
  return readiness;
}

/**
 * Pick the single most valuable next step.
 *
 * @param profile Current profile snapshot.
 * @returns A short, actionable sentence.
 */
export function nextActionFor(profile: Profile): string {
  if (!profile.discovery) return "Take the 2-minute discovery quiz to unlock your paths.";
  if (!profile.chosenPathId) return "Pick the path that fits you best on the Discover page.";
  const roadmap = getRoadmap(profile);
  const pathId = profile.chosenPathId;
  const next = flattenMilestones(roadmap).find(m => !profile.completed[milestoneKey(pathId, m.id)]);
  if (next) return `Start “${next.title}” on your roadmap.`;
  if (!profile.weekly) return "Generate this week's plan to turn your roadmap into daily actions.";
  const doneTasks = new Set(profile.weekly.done);
  const openTask = profile.weekly.plan.tasks.find(task => !doneTasks.has(task.id));
  if (openTask) return `Finish “${openTask.title}” to complete this week's plan.`;
  return "You're up to date — share your progress or explore a new focus.";
}

/**
 * Summarise streak and consistency for the agent context.
 *
 * @param activeDays ISO days on which the student was active.
 * @returns Streak length and active days in the last week.
 */
export function consistencyStats(activeDays: string[]): { streak: number; activeThisWeek: number } {
  return { streak: getStreak(activeDays), activeThisWeek: activeDaysInWindow(activeDays) };
}
