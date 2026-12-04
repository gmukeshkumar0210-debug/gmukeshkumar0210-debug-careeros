import { act, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  emptyProfile,
  getProgress,
  PERSIST_DEBOUNCE_MS,
  ProfileProvider,
  toSnapshot,
  useProfile,
} from "@/lib/profile";
import { computeReadiness } from "@/lib/scoring";
import { checksum } from "@/lib/security";
import { STORAGE_KEY } from "@shared/career";
import { makeDiscovery, makePlan, makeRoadmap } from "./fixtures";

let store: ReturnType<typeof useProfile> | null = null;

function Probe() {
  store = useProfile();
  return <output data-testid="score">{computeReadiness(store.profile).score}</output>;
}

function renderStore() {
  return render(
    <ProfileProvider>
      <Probe />
    </ProfileProvider>
  );
}

function current() {
  if (!store) throw new Error("Probe not mounted");
  return store;
}

describe("profile store ecosystem flow", () => {
  it("starts empty and reports a zero readiness score", () => {
    renderStore();
    expect(screen.getByTestId("score")).toHaveTextContent("0");
    expect(current().profile.name).toBe("");
  });

  it("recalculates readiness when a path is chosen", () => {
    renderStore();
    act(() => {
      current().update(draft => ({ ...draft, discovery: makeDiscovery(), chosenPathId: "tech" }));
    });
    expect(Number(screen.getByTestId("score").textContent)).toBeGreaterThanOrEqual(25);
  });

  it("recalculates progress and snapshot when a milestone is completed", () => {
    renderStore();
    act(() => {
      current().update(draft => ({
        ...draft,
        discovery: makeDiscovery(),
        chosenPathId: "tech",
        roadmaps: { "tech:balanced": makeRoadmap() },
      }));
    });
    const before = getProgress(current().profile);
    act(() => {
      current().update(draft => ({ ...draft, completed: { ...draft.completed, "tech::m1": true } }));
    });
    const after = getProgress(current().profile);
    expect(after.done).toBe(before.done + 1);
    expect(after.xp).toBe(50);
    const snapshot = toSnapshot(current().profile);
    expect(snapshot.completed.map(item => item.id)).toContain("m1");
    expect(snapshot.chosenPath?.id).toBe("tech");
  });

  it("keeps the agent snapshot's next milestone in sync with the roadmap", () => {
    renderStore();
    act(() => {
      current().update(draft => ({
        ...draft,
        discovery: makeDiscovery(),
        chosenPathId: "tech",
        roadmaps: { "tech:balanced": makeRoadmap() },
      }));
    });
    expect(toSnapshot(current().profile).nextMilestone).toBe("Milestone m1");
    act(() => {
      current().update(draft => ({ ...draft, completed: { "tech::m1": true } }));
    });
    expect(toSnapshot(current().profile).nextMilestone).toBe("Milestone m2");
  });

  it("adds weekly tasks to the readiness score deterministically", () => {
    renderStore();
    act(() => {
      current().update(draft => ({
        ...draft,
        discovery: makeDiscovery(),
        chosenPathId: "tech",
        roadmaps: { "tech:balanced": makeRoadmap() },
        weekly: { plan: makePlan(), weekKey: "2026-01-05", pathId: "tech", done: [] },
      }));
    });
    const baseline = computeReadiness(current().profile).score;
    act(() => {
      current().update(draft =>
        draft.weekly
          ? { ...draft, weekly: { ...draft.weekly, done: [...draft.weekly.done, "t1"] } }
          : draft
      );
    });
    expect(computeReadiness(current().profile).score).toBeGreaterThan(baseline);
  });

  it("persists a checksummed envelope after the debounce window", async () => {
    renderStore();
    act(() => {
      current().update(draft => ({ ...draft, name: "Asha" }));
    });
    await waitFor(
      () => {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        expect(raw).toBeTruthy();
        const envelope = JSON.parse(raw as string) as { checksum: string; profile: { name: string } };
        expect(envelope.profile.name).toBe("Asha");
        expect(envelope.checksum).toBe(checksum(envelope.profile));
      },
      { timeout: PERSIST_DEBOUNCE_MS + 1000 }
    );
  });

  it("flags tampered storage instead of trusting it blindly", () => {
    const tamperedProfile = { name: "Hacker", version: 2 };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 2, checksum: "deadbeef", profile: tamperedProfile })
    );
    renderStore();
    expect(current().integrity.tampered).toBe(true);
    expect(screen.getByTestId("score")).toHaveTextContent("0");
  });

  it("loads an intact envelope without flagging tampering", () => {
    const profile = { ...emptyProfile(), name: "Asha" };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 2, checksum: checksum(profile), profile })
    );
    renderStore();
    expect(current().integrity.tampered).toBe(false);
    expect(current().profile.name).toBe("Asha");
  });
});
