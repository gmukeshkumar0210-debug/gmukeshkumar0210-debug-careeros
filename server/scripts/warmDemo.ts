/**
 * Pre-generates the "Demo student" results with Gemini and writes them into
 * server/demoData.ts, so judges can walk the whole journey instantly.
 *
 * Run: npx tsx server/scripts/warmDemo.ts
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { DEMO_STUDENT, buildAnswers } from "../../shared/career";
import type { OpportunityResult, Roadmap } from "../../shared/career";
import * as career from "../career";

async function main() {
  const picks: Record<string, string[]> = {};
  DEMO_STUDENT.answers.forEach(a => {
    picks[a.qid] = [...a.picks];
  });
  const answers = buildAnswers(picks);

  console.log("discovery…");
  const discovery = await career.discover(DEMO_STUDENT.name, answers, false);
  console.log("   paths:", discovery.paths.map(p => p.title).join(" | "));

  const roadmaps: Record<string, Roadmap> = {};
  const opportunities: Record<string, OpportunityResult> = {};

  for (const [index, chosen] of discovery.paths.entries()) {
    console.log(`${index + 1}/${discovery.paths.length} roadmap + opportunities: ${chosen.title}`);
    roadmaps[chosen.id] = await career.roadmap(answers, chosen, false);
    opportunities[chosen.id] = await career.opportunities(answers, chosen, false);
  }

  const firstPath = discovery.paths[0];
  const firstRoadmap = roadmaps[firstPath.id];
  const milestones = firstRoadmap.phases.flatMap(p => p.milestones);

  console.log("weekly plan…");
  const weekly = await career.weeklyPlan(
    {
      name: DEMO_STUDENT.name,
      answers,
      chosenPath: firstPath,
      completed: [],
      totalMilestones: milestones.length,
      nextMilestone: milestones[0]?.title ?? "",
      reminders: [],
    },
    false
  );

  const cache = {
    student: DEMO_STUDENT.name,
    generatedAt: new Date().toISOString(),
    discovery,
    roadmaps,
    opportunities,
    weekly,
  };

  const out = `import type {
  DiscoveryResult,
  OpportunityResult,
  Roadmap,
  WeeklyPlan,
} from "../shared/career";

/**
 * Pre-generated results for the built-in "Demo student".
 * Regenerate with: npx tsx server/scripts/warmDemo.ts
 * The demo button then walks the full journey instantly, without waiting for Gemini.
 */
export type DemoCache = {
  student: string;
  generatedAt: string;
  discovery: DiscoveryResult;
  roadmaps: Record<string, Roadmap>;
  opportunities: Record<string, OpportunityResult>;
  weekly: WeeklyPlan;
};

export const demoCache: DemoCache | null = ${JSON.stringify(cache, null, 2)};
`;

  const target = path.resolve(import.meta.dirname, "../demoData.ts");
  await writeFile(target, out, "utf8");
  await writeFile("/tmp/demo-output.json", JSON.stringify(cache, null, 2), "utf8");
  console.log("wrote", target);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
