import type { CareerPath, Roadmap } from "@shared/career";

export type RoadmapReportRequest = {
  name: string;
  path: CareerPath;
  roadmap: Roadmap;
  /** milestone ids the student has already ticked off */
  completed: string[];
};

function fallbackFilename(name: string) {
  const clean =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "student";
  return `CareerOS-Roadmap-${clean}.pdf`;
}

/**
 * Asks the server to build a printable PDF of the current roadmap and saves it
 * to the student's device. Works on phones (Chrome/Safari) as a normal download.
 */
export async function downloadRoadmapReport({
  name,
  path,
  roadmap,
  completed,
}: RoadmapReportRequest) {
  const response = await fetch("/api/reports/roadmap.pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, path, roadmap, completed }),
  });

  if (!response.ok) {
    let message = "We couldn't create your PDF. Please try again.";
    try {
      const body = (await response.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // Keep the friendly default when the body isn't JSON.
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fallbackFilename(name || path.title);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
