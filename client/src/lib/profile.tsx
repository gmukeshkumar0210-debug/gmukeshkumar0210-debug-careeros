import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
  type OpportunityResult,
  type ProfileSnapshot,
  type Reminder,
  type Roadmap,
  type WeeklyPlan,
} from "@shared/career";

export type AgentNote = {
  id: string;
  message: string;
  suggestions: string[];
  createdAt: string;
};

export type Profile = {
  version: 1;
  name: string;
  /** quiz answers keyed by question id */
  answers: Record<string, string[]>;
  demo: boolean;
  discovery: DiscoveryResult | null;
  chosenPathId: string | null;
  roadmaps: Record<string, Roadmap>;
  opportunities: Record<string, OpportunityResult>;
  /** `${pathId}::${milestoneId}` */
  completed: Record<string, boolean>;
  reminders: Reminder[];
  weekly: { plan: WeeklyPlan; weekKey: string; pathId: string; progress?: number } | null;
  chat: ChatMessage[];
  notes: AgentNote[];
  startedAt: string;
  updatedAt: string;
};

export function emptyProfile(): Profile {
  const now = new Date().toISOString();
  return {
    version: 1,
    name: "",
    answers: {},
    demo: false,
    discovery: null,
    chosenPathId: null,
    roadmaps: {},
    opportunities: {},
    completed: {},
    reminders: [],
    weekly: null,
    chat: [],
    notes: [],
    startedAt: now,
    updatedAt: now,
  };
}

function loadProfile(): Profile {
  if (typeof window === "undefined") return emptyProfile();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProfile();
    const parsed = JSON.parse(raw) as Partial<Profile>;
    if (!parsed || parsed.version !== 1) return emptyProfile();
    return { ...emptyProfile(), ...parsed };
  } catch {
    return emptyProfile();
  }
}

type ProfileContextValue = {
  profile: Profile;
  update: (recipe: (draft: Profile) => Profile) => void;
  reset: () => void;
  startDemo: () => void;
  answeredCount: number;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(() => loadProfile());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Storage full or blocked — the app still works for this session.
    }
  }, [profile]);

  // Keep two open tabs in sync instead of overwriting each other's progress.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as Partial<Profile>;
        if (parsed?.version === 1) setProfile({ ...emptyProfile(), ...parsed });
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
  }, []);

  const startDemo = useCallback(() => {
    const picks: Record<string, string[]> = {};
    DEMO_STUDENT.answers.forEach(a => {
      picks[a.qid] = [...a.picks];
    });
    setProfile({
      ...emptyProfile(),
      name: DEMO_STUDENT.name,
      answers: picks,
      demo: true,
    });
  }, []);

  const answeredCount = useMemo(
    () => QUIZ.filter(q => (profile.answers[q.id]?.length ?? 0) > 0).length,
    [profile.answers]
  );

  const value = useMemo(
    () => ({ profile, update, reset, startDemo, answeredCount }),
    [profile, update, reset, startDemo, answeredCount]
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

export function getChosenPath(profile: Profile): CareerPath | null {
  if (!profile.discovery || !profile.chosenPathId) return null;
  return profile.discovery.paths.find(p => p.id === profile.chosenPathId) ?? null;
}

export function getRoadmap(profile: Profile): Roadmap | null {
  return profile.chosenPathId ? profile.roadmaps[profile.chosenPathId] ?? null : null;
}

export function getOpportunities(profile: Profile): OpportunityResult | null {
  return profile.chosenPathId ? profile.opportunities[profile.chosenPathId] ?? null : null;
}

export function flattenMilestones(roadmap: Roadmap | null) {
  if (!roadmap) return [];
  return roadmap.phases.flatMap((phase, phaseIndex) =>
    phase.milestones.map(m => ({ ...m, phaseTitle: phase.title, phaseIndex }))
  );
}

export function milestoneKey(pathId: string, milestoneId: string) {
  return `${pathId}::${milestoneId}`;
}

export function getProgress(profile: Profile) {
  const roadmap = getRoadmap(profile);
  const milestones = flattenMilestones(roadmap);
  const pathId = profile.chosenPathId ?? "";
  const done = milestones.filter(m => profile.completed[milestoneKey(pathId, m.id)]).length;
  return {
    total: milestones.length,
    done,
    percent: milestones.length ? Math.round((done / milestones.length) * 100) : 0,
  };
}

export function getNextMilestone(profile: Profile) {
  const roadmap = getRoadmap(profile);
  const pathId = profile.chosenPathId ?? "";
  const next = flattenMilestones(roadmap).find(
    m => !profile.completed[milestoneKey(pathId, m.id)]
  );
  return next ?? null;
}

/** Monday of the current week, as YYYY-MM-DD — the key for "This Week". */
export function currentWeekKey(date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7; // Monday = 0
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - diff);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${dayOfMonth}`;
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
    reminders: profile.reminders,
  };
}
