import { describe, expect, it } from "vitest";
import { emptyProfile } from "@/lib/profile";
import {
  activeDaysInWindow,
  computeReadiness,
  consistencyStats,
  nextActionFor,
  READINESS_WEIGHTS,
} from "@/lib/scoring";
import { makeDiscovery, makePlan, profileWithPath } from "./fixtures";

describe("readiness scoring", () => {
  it("weights add up to 100", () => {
    const total = Object.values(READINESS_WEIGHTS).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(100);
  });

  it("scores an empty profile as exploring with zero points", () => {
    const readiness = computeReadiness(emptyProfile());
    expect(readiness.score).toBe(0);
    expect(readiness.band).toBe("Exploring");
    expect(readiness.breakdown).toEqual({ discovery: 0, roadmap: 0, weekly: 0, consistency: 0 });
  });

  it("awards discovery points once a path is chosen", () => {
    const readiness = computeReadiness(profileWithPath());
    expect(readiness.breakdown.discovery).toBe(READINESS_WEIGHTS.discovery);
  });

  it("scales roadmap points with completed milestones", () => {
    const profile = profileWithPath({
      completed: { "tech::m1": true, "tech::m2": true },
    });
    const readiness = computeReadiness(profile);
    expect(readiness.breakdown.roadmap).toBe(Math.round((2 / 4) * READINESS_WEIGHTS.roadmap));
  });

  it("reaches 45 roadmap points when every milestone is done", () => {
    const profile = profileWithPath({
      completed: { "tech::m1": true, "tech::m2": true, "tech::m3": true, "tech::m4": true },
    });
    expect(computeReadiness(profile).breakdown.roadmap).toBe(READINESS_WEIGHTS.roadmap);
  });

  it("scores the weekly plan from completed tasks", () => {
    const profile = profileWithPath({
      weekly: { plan: makePlan(), weekKey: "2026-01-05", pathId: "tech", done: ["t1"] },
    });
    expect(computeReadiness(profile).breakdown.weekly).toBe(READINESS_WEIGHTS.weekly / 2);
  });

  it("caps the total score at 100", () => {
    const profile = profileWithPath({
      completed: { "tech::m1": true, "tech::m2": true, "tech::m3": true, "tech::m4": true },
      weekly: { plan: makePlan(), weekKey: "2026-01-05", pathId: "tech", done: ["t1", "t2"] },
    });
    expect(computeReadiness(profile).score).toBeLessThanOrEqual(100);
    expect(computeReadiness(profile).score).toBeGreaterThan(0);
  });

  it("labels 70+ as interview-ready", () => {
    const profile = profileWithPath({
      completed: { "tech::m1": true, "tech::m2": true, "tech::m3": true, "tech::m4": true },
    });
    expect(computeReadiness(profile).band).toBe("Interview-ready");
  });

  it("suggests the quiz as the first next action", () => {
    expect(nextActionFor(emptyProfile())).toMatch(/discovery quiz/i);
  });

  it("suggests choosing a path once discovery exists", () => {
    const profile = { ...emptyProfile(), discovery: makeDiscovery() };
    expect(nextActionFor(profile)).toMatch(/Pick the path/i);
  });

  it("suggests the next unfinished milestone", () => {
    const action = nextActionFor(profileWithPath());
    expect(action).toContain("Milestone m1");
  });

  it("counts only active days inside the window", () => {
    const today = new Date();
    const iso = (offset: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() - offset);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    expect(activeDaysInWindow([iso(0), iso(1), iso(10)], 7, today)).toBe(2);
    const stats = consistencyStats([iso(0), iso(1), iso(2)]);
    expect(stats.streak).toBe(3);
    expect(stats.activeThisWeek).toBe(3);
  });
});

describe("scoring performance", () => {
  it("computes 1,000 readiness evaluations in under 50 ms", () => {
    // Distinct profile objects so the per-profile cache cannot mask the work.
    const profiles = Array.from({ length: 1000 }, (_, index) =>
      profileWithPath({
        completed: index % 2 ? { "tech::m1": true } : {},
        activeDays: [`2026-01-${String((index % 28) + 1).padStart(2, "0")}`],
      })
    );
    const started = performance.now();
    for (const profile of profiles) computeReadiness(profile);
    const elapsed = performance.now() - started;
    expect(elapsed).toBeLessThan(50);
  });
});
