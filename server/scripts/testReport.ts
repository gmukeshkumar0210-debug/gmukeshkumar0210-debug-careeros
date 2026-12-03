import fs from "node:fs";
import { demoCache } from "../demoData";

/**
 * Builds a sample PDF report payload from the demo cache and renders it locally,
 * so the layout can be checked without clicking through the app.
 * Usage: npx tsx server/scripts/testReport.ts [outDir]
 */
async function main() {
  if (!demoCache) throw new Error("Demo cache is empty — run warmDemo first.");

  const path = demoCache.discovery.paths[0];
  const roadmap = demoCache.roadmaps[path.id];
  if (!roadmap) throw new Error(`No demo roadmap for ${path.id}`);

  const allMilestones = roadmap.phases.flatMap(p => p.milestones);
  const completed = allMilestones.slice(0, 5).map(m => m.id);

  const payload = { name: demoCache.student, path, roadmap, completed };

  const { createRoadmapReport, parseReportInput } = await import("../report");
  const doc = createRoadmapReport(parseReportInput(payload));
  const outDir = process.argv[2] ?? "/tmp";
  const out = `${outDir}/report-test.pdf`;

  await new Promise<void>((resolve, reject) => {
    const stream = fs.createWriteStream(out);
    doc.pipe(stream);
    doc.on("error", reject);
    stream.on("finish", resolve);
    doc.end();
  });

  const { size } = fs.statSync(out);
  console.log(`Wrote ${out} (${(size / 1024).toFixed(0)} KB, ${allMilestones.length} milestones)`);
  fs.writeFileSync(`${outDir}/report-payload.json`, JSON.stringify(payload));
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
