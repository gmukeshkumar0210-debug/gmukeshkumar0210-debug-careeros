/**
 * Shared contract between the browser and the server.
 * Everything the student answers is stored on the client and sent along so
 * Gemini can personalise every recommendation.
 */

export type QuizOption = {
  value: string;
  label: string;
  emoji?: string;
};

export type QuizQuestion = {
  id: string;
  title: string;
  hint: string;
  emoji: string;
  /** "text" renders one open question instead of tap options. */
  type?: "text";
  placeholder?: string;
  multi?: boolean;
  maxPicks?: number;
  options: QuizOption[];
};

/** Ten quick questions: nine taps and one "in your own words" answer. */
export const QUIZ: QuizQuestion[] = [
  {
    id: "subjects",
    emoji: "📚",
    title: "Which subjects do you actually enjoy?",
    hint: "Pick up to 3. Be honest — not the ones you're told to like.",
    multi: true,
    maxPicks: 3,
    options: [
      { value: "Maths", label: "Maths", emoji: "➗" },
      { value: "Physics & Chemistry", label: "Physics & Chemistry", emoji: "⚛️" },
      { value: "Biology", label: "Biology", emoji: "🧬" },
      { value: "Computer Science", label: "Computer Science", emoji: "💻" },
      { value: "Social Studies", label: "Social Studies", emoji: "🗺️" },
      { value: "English & Languages", label: "English & Languages", emoji: "📖" },
      { value: "Economics & Commerce", label: "Economics & Commerce", emoji: "💰" },
      { value: "Art, Music & Design", label: "Art, Music & Design", emoji: "🎨" },
      { value: "Environmental Science", label: "Environmental Science", emoji: "🌱" },
    ],
  },
  {
    id: "fun",
    emoji: "🎮",
    title: "Outside class, what do you do for fun?",
    hint: "Choose everything that sounds like you.",
    multi: true,
    maxPicks: 3,
    options: [
      { value: "Building or repairing things", label: "Building or repairing things", emoji: "🔧" },
      {
        value: "Drawing, designing or editing videos",
        label: "Drawing, designing or editing videos",
        emoji: "🖌️",
      },
      { value: "Coding or gaming", label: "Coding or gaming", emoji: "👾" },
      { value: "Reading or writing stories", label: "Reading or writing stories", emoji: "✍️" },
      { value: "Sports or fitness", label: "Sports or fitness", emoji: "🏅" },
      { value: "Debating and quizzes", label: "Debating and quizzes", emoji: "🎤" },
      { value: "Cooking, gardening or nature", label: "Cooking, gardening or nature", emoji: "🌿" },
      {
        value: "Helping people or organising events",
        label: "Helping people or organising events",
        emoji: "🤝",
      },
    ],
  },
  {
    id: "problem",
    emoji: "🧩",
    title: "A problem shows up. What do you do first?",
    hint: "There's no wrong answer here.",
    options: [
      {
        value: "Break it into steps and analyse it",
        label: "Break it into steps and analyse it",
        emoji: "🧠",
      },
      {
        value: "Try a quick rough fix and see what happens",
        label: "Try a quick rough fix and see what happens",
        emoji: "🛠️",
      },
      { value: "Talk it out with friends or family", label: "Talk it out with friends or family", emoji: "💬" },
      {
        value: "Look up ideas and sketch a few options",
        label: "Look up ideas and sketch a few options",
        emoji: "💡",
      },
    ],
  },
  {
    id: "workstyle",
    emoji: "🚀",
    title: "How do you like to work best?",
    hint: "This is about your style, not your marks.",
    options: [
      {
        value: "Hands-on — tools, machines, field work",
        label: "Hands-on — tools, machines, field work",
        emoji: "⚙️",
      },
      { value: "Creative — ideas, design, stories", label: "Creative — ideas, design, stories", emoji: "🎨" },
      { value: "Analytical — data, patterns, logic", label: "Analytical — data, patterns, logic", emoji: "📊" },
      { value: "With people — teams, teaching, serving", label: "With people — teams, teaching, serving", emoji: "🫶" },
    ],
  },
  {
    id: "world",
    emoji: "🌍",
    title: "What would you love to change in the world?",
    hint: "Pick the one that gives you the most energy.",
    options: [
      { value: "Better healthcare for everyone", label: "Better healthcare for everyone", emoji: "🏥" },
      { value: "A cleaner planet", label: "A cleaner planet", emoji: "🌱" },
      { value: "Good education for every kid", label: "Good education for every kid", emoji: "🎓" },
      { value: "New technology and AI", label: "New technology and AI", emoji: "🤖" },
      { value: "Fair businesses and good jobs", label: "Fair businesses and good jobs", emoji: "💼" },
      { value: "Art, culture and sports", label: "Art, culture and sports", emoji: "🎭" },
      { value: "Safety and justice", label: "Safety and justice", emoji: "⚖️" },
    ],
  },
  {
    id: "learn",
    emoji: "🧠",
    title: "How do you learn something new fastest?",
    hint: "Think about the last thing you got really good at.",
    options: [
      { value: "Watch a video, then try it", label: "Watch a video, then try it", emoji: "▶️" },
      { value: "Read and make notes", label: "Read and make notes", emoji: "📝" },
      {
        value: "Jump into a project and learn by doing",
        label: "Jump into a project and learn by doing",
        emoji: "🧪",
      },
      { value: "Learn with friends", label: "Learn with friends", emoji: "👯" },
    ],
  },
  {
    id: "maths",
    emoji: "➗",
    title: "How do you feel about maths?",
    hint: "This helps us pick a stream that won't torture you.",
    options: [
      { value: "I love maths", label: "I love maths", emoji: "❤️" },
      { value: "It's okay when explained well", label: "It's okay when explained well", emoji: "🙂" },
      { value: "I prefer words and ideas", label: "I prefer words and ideas", emoji: "📚" },
      { value: "I try to avoid it", label: "I try to avoid it", emoji: "😅" },
    ],
  },
  {
    id: "fiveyears",
    emoji: "⏳",
    title: "Where do you hope to be in 5 years?",
    hint: "Nothing is locked in — just your current gut feeling.",
    options: [
      {
        value: "Earning early with a diploma or job",
        label: "Earning early with a diploma or job",
        emoji: "💼",
      },
      { value: "Studying in a good college", label: "Studying in a good college", emoji: "🎓" },
      { value: "Starting my own thing", label: "Starting my own thing", emoji: "🚀" },
      { value: "Studying abroad", label: "Studying abroad", emoji: "✈️" },
      { value: "No idea yet — keep options open", label: "No idea yet — keep options open", emoji: "🔭" },
    ],
  },
  {
    id: "strength",
    emoji: "⭐",
    title: "What do people say you're really good at?",
    hint: "Friends, teachers, cousins — what do they notice?",
    options: [
      { value: "Explaining things to others", label: "Explaining things to others", emoji: "🗣️" },
      { value: "Making and building things", label: "Making and building things", emoji: "🔨" },
      { value: "Drawing and designing", label: "Drawing and designing", emoji: "🖌️" },
      { value: "Organising and leading", label: "Organising and leading", emoji: "📋" },
      { value: "Numbers and logic", label: "Numbers and logic", emoji: "🔢" },
      { value: "Writing and speaking", label: "Writing and speaking", emoji: "✍️" },
      { value: "Fixing tech", label: "Fixing tech", emoji: "🔌" },
      { value: "Sport and movement", label: "Sport and movement", emoji: "⚽" },
    ],
  },
  {
    id: "dream",
    emoji: "💭",
    type: "text",
    title: "In your own words — what would make you proud in 5 years?",
    hint: "One or two lines is enough. Anything counts: a job, a skill, a business, a place you want to reach.",
    placeholder: "e.g. I want to build apps people actually use, and earn enough to support my family.",
    options: [],
  },
];

export type StudentAnswer = {
  qid: string;
  question: string;
  picks: string[];
};

export type StudentAnswers = StudentAnswer[];

/** A fixed sample student so the whole journey can be shown in seconds. */
export const DEMO_STUDENT = {
  name: "Ananya",
  answers: [
    { qid: "subjects", picks: ["Computer Science", "Maths", "Art, Music & Design"] },
    { qid: "fun", picks: ["Coding or gaming", "Drawing, designing or editing videos"] },
    { qid: "problem", picks: ["Look up ideas and sketch a few options"] },
    { qid: "workstyle", picks: ["Creative — ideas, design, stories"] },
    { qid: "world", picks: ["New technology and AI"] },
    { qid: "learn", picks: ["Jump into a project and learn by doing"] },
    { qid: "maths", picks: ["It's okay when explained well"] },
    { qid: "fiveyears", picks: ["Starting my own thing"] },
    { qid: "strength", picks: ["Drawing and designing"] },
    { qid: "dream", picks: ["Design apps and games people love using, and start my own studio."] },
  ],
} as const;

export function buildAnswers(picks: Record<string, string[]>): StudentAnswers {
  return QUIZ.map(q => ({
    qid: q.id,
    question: q.title,
    picks: picks[q.id] ?? [],
  }));
}

export type StreamOption = {
  name: string;
  subjects: string;
  note: string;
};

export type RadarAxis = { axis: string; value: number };

export type CareerPath = {
  id: string;
  title: string;
  tagline: string;
  emoji: string;
  category: string;
  isEmerging: boolean;
  fitScore: number;
  why: string;
  whyPoints: { answer: string; link: string }[];
  stream: StreamOption;
  focusSubjects: string[];
  skills: string[];
  dayInLife: string;
  salary: string;
  growth: string;
};

export type DiscoveryResult = {
  headline: string;
  greeting: string;
  summary: string;
  radar: RadarAxis[];
  paths: CareerPath[];
  tip: string;
};

export type MilestoneType =
  | "qualification"
  | "certification"
  | "skill"
  | "project"
  | "experience"
  | "exam";

export type Milestone = {
  id: string;
  title: string;
  detail: string;
  type: MilestoneType;
  duration: string;
  resource: string;
  /** XP awarded when ticked. */
  points: number;
};

export type RoadmapPhase = {
  id: string;
  title: string;
  timeframe: string;
  horizon: "short" | "long";
  summary: string;
  milestones: Milestone[];
};

export type Roadmap = {
  pathTitle: string;
  overview: string;
  phases: RoadmapPhase[];
  alternatives: { title: string; why: string; stream: string }[];
  encouragement: string;
  focus?: string;
};

export type WeeklyTask = {
  id: string;
  kind: "learn" | "project" | "opportunity";
  title: string;
  why: string;
  action: string;
  minutes: number;
};

export type WeeklyPlan = {
  theme: string;
  motivation: string;
  tasks: WeeklyTask[];
  projectStep: { title: string; detail: string; share: string };
  nextAfterDone: string;
};

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type NextStep = {
  message: string;
  suggestions: string[];
};

/** What the agent is allowed to know about the student. */
export type ProfileSnapshot = {
  name: string;
  answers: StudentAnswers;
  chosenPath: CareerPath | null;
  completed: { id: string; title: string }[];
  totalMilestones: number;
  nextMilestone: string;
};

export const STORAGE_KEY = "careeros.profile.v2";

/** Focus options for "Regenerate with a different focus". */
export const ROADMAP_FOCUSES = [
  { id: "balanced", label: "Balanced", emoji: "⚖️" },
  { id: "projects", label: "More hands-on projects", emoji: "🛠️" },
  { id: "fast-job", label: "Earn sooner", emoji: "⚡" },
  { id: "college", label: "Best college route", emoji: "🎓" },
  { id: "research", label: "Deeper studies", emoji: "🔬" },
  { id: "startup", label: "Build my own thing", emoji: "🚀" },
] as const;
