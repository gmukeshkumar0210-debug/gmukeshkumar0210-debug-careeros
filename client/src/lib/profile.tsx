import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_STUDENT,
  QUIZ,
  STORAGE_KEY,
  buildAnswers,
  type CareerPath,
  type ChatMessage,
  type DiscoveryResult,
  type ProfileSnapshot,
  type Roadmap,
  type WeeklyPlan,
} from "@shared/career";
import { checksum, sanitizeInput, storageAvailable, verifyChecksum } from "./security";

/** Delay before profile writes are flushed to localStorage (ms). */
export const PERSIST_DEBOUNCE_MS = 300;

/** Shape written to localStorage: the profile plus a tamper checksum. */
type StoredEnvelope = {
  version: 2;
  checksum: string;
  profile: Profile;
};

export type StorageIntegrity = {
  /** True when localStorage can be written. */
  available: boolean;
  /** True when the stored payload failed checksum verification. */
  tampered: boolean;
  /** ISO timestamp of the last successful write, if any. */
  lastSavedAt: string | null;
};

export type WeekState = {
  plan: WeeklyPlan;
  weekKey: string;
  pathId: string;
  done: string[];
};

export type Profile = {
  version: 2;
  name: string;
  /** quiz answers keyed by question id */
  answers: Record<string, string[]>;
  demo: boolean;
  discovery: DiscoveryResult | null;
  chosenPathId: string | null;
  /** keyed by `${pathId}:${focus}` */
  roadmaps: Record<string, Roadmap>;
  roadmapFocus: Record<string, string>;
  /** `${pathId}::${milestoneId}` */
  completed: Record<string, boolean>;
  weekly: WeekState | null;
  chat: ChatMessage[];
  /** ISO dates (YYYY-MM-DD) on which the student did something. */
  activeDays: string[];
  startedAt: string;
  updatedAt: string;
};

export function emptyProfile(): Profile {
  const now = new Date().toISOString();
  return {
    version: 2,
    name: "",
    answers: {},
    demo: false,
    discovery: null,
    chosenPathId: null,
    roadmaps: {},
    roadmapFocus: {},
    completed: {},
    weekly: null,
    chat: [],
    activeDays: [],
    startedAt: now,
    updatedAt: now,
  };
}

/**
 * Read the profile from localStorage and verify its checksum.
 *
 * Legacy payloads (a bare profile object) are accepted once and re-sealed on
 * the next write. A checksum mismatch loads the data but flags it as tampered.
 */
function loadProfile(): { profile: Profile; tampered: boolean } {
  if (typeof window === "undefined") return { profile: emptyProfile(), tampered: false };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { profile: emptyProfile(), tampered: false };
    const parsed = JSON.parse(raw) as Partial<StoredEnvelope> & Partial<Profile>;
    if (parsed && "profile" in parsed && parsed.profile) {
      const candidate = { ...emptyProfile(), ...parsed.profile } as Profile;
      const tampered = typeof parsed.checksum === "string" && !verifyChecksum(candidate, parsed.checksum);
      return { profile: candidate, tampered };
    }
    if (!parsed || parsed.version !== 2) return { profile: emptyProfile(), tampered: false };
    return { profile: { ...emptyProfile(), ...(parsed as Profile) }, tampered: false };
  } catch {
    return { profile: emptyProfile(), tampered: false };
  }
}

export function todayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

type ProfileContextValue = {
  profile: Profile;
  update: (recipe: (draft: Profile) => Profile) => void;
  reset: () => void;
  startDemo: () => void;
  markActive: () => void;
  answeredCount: number;
  /** Storage health, surfaced by the System Health dialog. */
  integrity: StorageIntegrity;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadProfile(), []);
  const [profile, setProfile] = useState<Profile>(initial.profile);
  const [integrity, setIntegrity] = useState<StorageIntegrity>(() => ({
    available: typeof window !== "undefined" && storageAvailable(),
    tampered: initial.tampered,
    lastSavedAt: null,
  }));
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string | null>(null);

  // Debounced persistence: rapid updates (typing, streaming) write once.
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        const envelope: StoredEnvelope = { version: 2, checksum: checksum(profile), profile };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
        const savedAt = new Date().toISOString();
        setIntegrity(prev =>
          prev.available && !prev.tampered ? prev : { available: true, tampered: false, lastSavedAt: savedAt }
        );
        lastSavedRef.current = savedAt;
      } catch {
        setIntegrity(prev => ({ ...prev, available: false }));
      }
    }, PERSIST_DEBOUNCE_MS);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [profile]);

  // Keep two open tabs in sync instead of overwriting each other's progress.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as Partial<StoredEnvelope>;
        if (parsed?.profile) setProfile({ ...emptyProfile(), ...parsed.profile });
      } catch {
        // Ignore malformed values from another tab.
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((recipe: (draft: Profile) => Profile) => {
    setProfile(prev => ({ ...recipe(prev), updatedAt: new Date().toISOString() }));
  }, []);

  const reset = useCallback(() => {
    setProfile(emptyProfile());
    setIntegrity(prev => ({ ...prev, tampered: false }));
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const startDemo = useCallback(() => {
    const picks: Record<string, string[]> = {};
    DEMO_STUDENT.answers.forEach(a => {
      picks[a.qid] = [...a.picks];
    });
    setProfile({
      ...emptyProfile(),
      name: sanitizeInput(DEMO_STUDENT.name, 80),
      answers: picks,
      demo: true,
      activeDays: [todayKey()],
    });
  }, []);

  const markActive = useCallback(() => {
    const day = todayKey();
    setProfile(prev => {
      // Set lookup keeps this O(1) even after years of active days.
      if (new Set(prev.activeDays).has(day)) return prev;
      return { ...prev, activeDays: [...prev.activeDays, day], updatedAt: new Date().toISOString() };
    });
  }, []);

  const answeredCount = useMemo(
    () => QUIZ.filter(q => (profile.answers[q.id]?.length ?? 0) > 0).length,
    [profile.answers]
  );

  const value = useMemo(
    () => ({ profile, update, reset, startDemo, markActive, answeredCount, integrity }),
    [profile, update, reset, startDemo, markActive, answeredCount, integrity]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}

// ---------------------------------------------------------------------------
// Derived selectors
// ---------------------------------------------------------------------------

/** Path-id → path index, built once per discovery result. */
const pathIndexCache = new WeakMap<DiscoveryResult, Map<string, CareerPath>>();

function pathIndex(discovery: DiscoveryResult): Map<string, CareerPath> {
  let index = pathIndexCache.get(discovery);
  if (!index) {
    index = new Map(discovery.paths.map(path => [path.id, path]));
    pathIndexCache.set(discovery, index);
  }
  return index;
}

/**
 * Look up the chosen career path.
 *
 * @param profile Current profile.
 * @returns The chosen path, or null before a path is picked.
 */
export function getChosenPath(profile: Profile): CareerPath | null {
  if (!profile.discovery || !profile.chosenPathId) return null;
  return pathIndex(profile.discovery).get(profile.chosenPathId) ?? null;
}

export function getFocus(profile: Profile): string {
  return profile.chosenPathId ? profile.roadmapFocus[profile.chosenPathId] ?? "balanced" : "balanced";
}

export function getRoadmap(profile: Profile): Roadmap | null {
  if (!profile.chosenPathId) return null;
  return profile.roadmaps[`${profile.chosenPathId}:${getFocus(profile)}`] ?? null;
}

/** A roadmap milestone annotated with its phase. */
export type FlatMilestone = Roadmap["phases"][number]["milestones"][number] & {
  phaseTitle: string;
  phaseIndex: number;
};

/** Flattened milestone list per roadmap object, so the flatMap runs once. */
const milestoneCache = new WeakMap<Roadmap, FlatMilestone[]>();

/**
 * Flatten a roadmap into a single ordered milestone list.
 *
 * @param roadmap Roadmap to flatten, or null.
 * @returns Milestones annotated with their phase title and index.
 */
export function flattenMilestones(roadmap: Roadmap | null): FlatMilestone[] {
  if (!roadmap) return [];
  const cached = milestoneCache.get(roadmap);
  if (cached) return cached;
  const list = roadmap.phases.flatMap((phase, phaseIndex) =>
    phase.milestones.map(m => ({ ...m, phaseTitle: phase.title, phaseIndex }))
  );
  milestoneCache.set(roadmap, list);
  return list;
}

export function milestoneKey(pathId: string, milestoneId: string) {
  return `${pathId}::${milestoneId}`;
}

export type Progress = {
  total: number;
  done: number;
  xp: number;
  percent: number;
};

/** Progress per profile object: profiles are immutable, so a cache is safe. */
const progressCache = new WeakMap<Profile, Progress>();

/**
 * Count completed milestones and XP for the chosen roadmap.
 *
 * Each milestone key is looked up once in the `completed` record (O(1) per
 * key), so the whole pass is O(n) in the number of milestones and cached per
 * profile object.
 *
 * @param profile Current profile.
 * @returns Totals, completed count and percentage.
 */
export function getProgress(profile: Profile): Progress {
  const cached = progressCache.get(profile);
  if (cached) return cached;
  const roadmap = getRoadmap(profile);
  const milestones = flattenMilestones(roadmap);
  const pathId = profile.chosenPathId ?? "";
  let done = 0;
  let xp = 0;
  for (const milestone of milestones) {
    if (profile.completed[milestoneKey(pathId, milestone.id)]) {
      done += 1;
      xp += milestone.points || 0;
    }
  }
  const progress: Progress = {
    total: milestones.length,
    done,
    xp,
    percent: milestones.length ? Math.round((done / milestones.length) * 100) : 0,
  };
  progressCache.set(profile, progress);
  return progress;
}

const XP_PER_LEVEL = 150;

export function getLevel(xp: number) {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into = xp % XP_PER_LEVEL;
  return {
    level,
    into,
    need: XP_PER_LEVEL,
    percent: Math.round((into / XP_PER_LEVEL) * 100),
    next: XP_PER_LEVEL - into,
  };
}

/** Consecutive active days ending today (or yesterday, so an evening streak survives midnight). */
export function getStreak(activeDays: string[]): number {
  if (!activeDays.length) return 0;
  const days = new Set(activeDays);
  const cursor = new Date();
  if (!days.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getNextMilestone(profile: Profile) {
  const roadmap = getRoadmap(profile);
  const pathId = profile.chosenPathId ?? "";
  const next = flattenMilestones(roadmap).find(m => !profile.completed[milestoneKey(pathId, m.id)]);
  return next ?? null;
}

/** Monday of the current week, as YYYY-MM-DD — the key for "This Week". */
export function currentWeekKey(date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7; // Monday = 0
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - diff);
  return todayKey(d);
}

export function toSnapshot(profile: Profile): ProfileSnapshot {
  const path = getChosenPath(profile);
  const pathId = profile.chosenPathId ?? "";
  const milestones = flattenMilestones(getRoadmap(profile));
  const completed = milestones
    .filter(m => profile.completed[milestoneKey(pathId, m.id)])
    .map(m => ({ id: m.id, title: m.title }));
  const next = milestones.find(m => !profile.completed[milestoneKey(pathId, m.id)]);

  return {
    name: profile.name,
    answers: buildAnswers(profile.answers),
    chosenPath: path,
    completed,
    totalMilestones: milestones.length,
    nextMilestone: next?.title ?? "",
  };
}
