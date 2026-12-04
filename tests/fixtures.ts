import type {
  CareerPath,
  DiscoveryResult,
  Milestone,
  Roadmap,
  WeeklyPlan,
} from "@shared/career";
import { emptyProfile, type Profile } from "@/lib/profile";

/** Minimal career path fixture. */
export function makePath(overrides: Partial<CareerPath> = {}): CareerPath {
  return {
    id: "tech",
    title: "Software & AI",
    tagline: "Build things people use.",
    emoji: "💻",
    category: "Technology",
    isEmerging: false,
    fitScore: 88,
    why: "You like solving puzzles.",
    whyPoints: [{ answer: "I like computers", link: "problem solving" }],
    stream: { name: "Science (PCM)", subjects: "Physics, Chemistry, Maths", note: "Keep maths." },
    focusSubjects: ["Maths"],
    skills: ["Python"],
    dayInLife: "Ship a feature.",
    salary: "₹6–12 LPA",
    growth: "High",
    ...overrides,
  };
}

/** Discovery result containing one path by default. */
export function makeDiscovery(overrides: Partial<DiscoveryResult> = {}): DiscoveryResult {
  return {
    headline: "You'd thrive in tech",
    greeting: "Nice answers!",
    summary: "You enjoy building.",
    radar: [{ axis: "Logic", value: 80 }],
    paths: [makePath()],
    tip: "Try a small project.",
    ...overrides,
  };
}

function makeMilestone(id: string, points = 50): Milestone {
  return {
    id,
    title: `Milestone ${id}`,
    detail: "Do the thing",
    type: "skill",
    duration: "2 weeks",
    resource: "https://example.com",
    points,
  };
}

/** Roadmap with two phases and four milestones. */
export function makeRoadmap(): Roadmap {
  return {
    pathTitle: "Software & AI",
    overview: "A plan",
    phases: [
      {
        id: "p1",
        title: "Foundations",
        timeframe: "0–3 months",
        horizon: "short",
        summary: "Basics",
        milestones: [makeMilestone("m1", 50), makeMilestone("m2", 50)],
      },
      {
        id: "p2",
        title: "Projects",
        timeframe: "3–6 months",
        horizon: "short",
        summary: "Build",
        milestones: [makeMilestone("m3", 100), makeMilestone("m4", 100)],
      },
    ],
    alternatives: [],
    encouragement: "Keep going!",
  };
}

/** Weekly plan with two tasks. */
export function makePlan(): WeeklyPlan {
  return {
    theme: "Start small",
    motivation: "One step",
    tasks: [
      { id: "t1", kind: "learn", title: "Learn Python", why: "Core", action: "Watch a video", minutes: 30 },
      { id: "t2", kind: "project", title: "Build a calculator", why: "Practice", action: "Code it", minutes: 60 },
    ],
    projectStep: { title: "Step 1", detail: "Plan", share: "Post it" },
    nextAfterDone: "Keep going",
  };
}

/** Profile with discovery and a chosen path, no progress yet. */
export function profileWithPath(overrides: Partial<Profile> = {}): Profile {
  return {
    ...emptyProfile(),
    name: "Asha",
    discovery: makeDiscovery(),
    chosenPathId: "tech",
    roadmaps: { "tech:balanced": makeRoadmap() },
    ...overrides,
  };
}
