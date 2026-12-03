import { invokeLLM, type Message } from "./_core/llm";
import { demoCache } from "./demoData";
import type {
  CareerPath,
  ChatMessage,
  DiscoveryResult,
  NextStep,
  OpportunityResult,
  ProfileSnapshot,
  Roadmap,
  StudentAnswers,
  WeeklyPlan,
} from "../shared/career";

/**
 * Every recommendation in CareerOS is produced by Gemini through the platform's
 * managed AI endpoint. Credentials come from the runtime environment
 * (MANUS_API_URL / MANUS_API_KEY) — never from source code.
 */
export const CAREER_MODEL = "gemini-3.8-flash";
const DEFAULT_MAX_TOKENS = 4096;
const CALL_TIMEOUT_MS = 100_000;

/** Never let a hung upstream keep the loading card spinning forever. */
function withTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Gemini timed out")), CALL_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

const MENTOR_PERSONA = `You are "Mentor", the AI career guide inside CareerOS, an app for a 15-year-old in India who has just finished Class 10 and does not know what to choose next.
You are warm, practical and specific. You never give generic advice: every recommendation must visibly use the student's own answers.
Write in simple, clear English a 15-year-old can read in one sitting. Short sentences. No jargon unless you explain it in the same breath. Indian context: streams after Class 10 (MPC, BiPC, MEC, CEC, HEC, Commerce with Applied Maths, Arts/Humanities, Polytechnic diploma, ITI), Indian exams (CBSE/state boards, CUET, JEE, NEET, NDA, CLAT, NIFT, NID, UCEED), Indian salaries in ₹ per year.
Never invent an exact deadline, fee or eligibility rule you are not confident about; if unsure, say "check the official site" in the text.`;

function answerLines(answers: StudentAnswers): string {
  return answers
    .filter(a => a.picks.length > 0)
    .map(a => `- ${a.question} → ${a.picks.join(", ")}`)
    .join("\n");
}

function profileBlock(profile: ProfileSnapshot): string {
  const path = profile.chosenPath;
  const done = profile.completed.length;
  return `STUDENT PROFILE
Name: ${profile.name || "the student"}
Answers:
${answerLines(profile.answers)}

Chosen path: ${
    path
      ? `${path.title} (${path.category}${path.isEmerging ? ", emerging field" : ""}); stream after Class 10: ${path.stream.name} — ${path.stream.subjects}. Skills being built: ${path.skills.join(", ")}.`
      : "not chosen yet"
  }
Roadmap progress: ${done}/${profile.totalMilestones || "?"} milestones done${
    profile.completed.length
      ? ` (completed: ${profile.completed.map(m => m.title).join("; ")})`
      : ""
  }.
Next unfinished milestone: ${profile.nextMilestone || "none yet"}.
Reminders saved: ${profile.reminders.length ? profile.reminders.map(r => `${r.title} (${r.deadlineText})`).join("; ") : "none"}.`;
}

function stripJson(text: string): string {
  let cleaned = text.trim();
  const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) cleaned = fence[1].trim();
  if (cleaned.startsWith("{") && cleaned.endsWith("}")) return cleaned;
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) return cleaned.slice(start, end + 1);
  return cleaned;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(stripJson(text));
  } catch {
    return null;
  }
}

function textOf(message: Message): string {
  if (typeof message.content === "string") return message.content;
  const parts = Array.isArray(message.content) ? message.content : [message.content];
  return parts
    .map(part => {
      if (typeof part === "string") return part;
      return part.type === "text" ? part.text : "";
    })
    .join("");
}

type GenerateOptions<T> = {
  prompt: string;
  schemaName: string;
  schema: Record<string, unknown>;
  validate: (value: unknown) => value is T;
  maxTokens?: number;
  thinkingBudget?: number;
};

/**
 * Ask Gemini for structured JSON. Tries the strict schema first, then one
 * schema-free retry with fence stripping — matching the documented recovery
 * sequence for structured output.
 */
async function generateJson<T>({
  prompt,
  schemaName,
  schema,
  validate,
  maxTokens = DEFAULT_MAX_TOKENS,
  thinkingBudget = 1024,
}: GenerateOptions<T>): Promise<T> {
  let lastProblem = "empty response";

  for (let attempt = 0; attempt < 2; attempt++) {
    const started = Date.now();
    const result = await withTimeout(
      invokeLLM({
        model: CAREER_MODEL,
        messages: [
          { role: "system", content: MENTOR_PERSONA },
          { role: "user", content: prompt },
        ],
        max_tokens: maxTokens,
        thinking: { budget_tokens: thinkingBudget },
        ...(attempt === 0
          ? {
              response_format: {
                type: "json_schema" as const,
                json_schema: { name: schemaName, strict: true, schema },
              },
            }
          : {}),
      })
    );

    const choice = result.choices?.[0];
    const raw = choice ? textOf(choice.message) : "";
    console.log(
      `[career] ${schemaName} attempt ${attempt + 1}: ${Date.now() - started}ms, ${raw.length} chars, finish=${choice?.finish_reason}`
    );

    if (!raw.trim()) {
      lastProblem = "Gemini returned an empty answer";
      continue;
    }

    const parsed = parseJson(raw);
    if (!parsed) {
      lastProblem = "Gemini's answer was not valid JSON";
      continue;
    }

    if (validate(parsed)) return parsed;
    lastProblem = "Gemini's answer was missing some details";
  }

  throw new Error(`CareerOS AI could not complete this step (${lastProblem}).`);
}

async function generateText(
  prompt: string,
  maxTokens = 1200,
  thinkingBudget = 512
): Promise<string> {
  const result = await withTimeout(
    invokeLLM({
      model: CAREER_MODEL,
      messages: [
        { role: "system", content: MENTOR_PERSONA },
        { role: "user", content: prompt },
      ],
      max_tokens: maxTokens,
      thinking: { budget_tokens: thinkingBudget },
    })
  );
  const text = result.choices?.[0] ? textOf(result.choices[0].message).trim() : "";
  if (!text) throw new Error("CareerOS AI returned an empty answer.");
  return text;
}

// ---------------------------------------------------------------------------
// JSON schemas (strict, every property required, no additional properties)
// ---------------------------------------------------------------------------

const str = { type: "string" } as const;
const num = { type: "number" } as const;
const bool = { type: "boolean" } as const;

function obj(properties: Record<string, unknown>) {
  return {
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  };
}

function arr(items: unknown) {
  return { type: "array", items };
}

const whyPointSchema = obj({ answer: str, link: str });

const pathSchema = obj({
  id: str,
  title: str,
  tagline: str,
  emoji: str,
  category: str,
  isEmerging: bool,
  fitScore: num,
  why: str,
  whyPoints: arr(whyPointSchema),
  stream: obj({ name: str, subjects: str, note: str }),
  focusSubjects: arr(str),
  skills: arr(str),
  dayInLife: str,
  salary: str,
  growth: str,
});

const discoverySchema = obj({
  greeting: str,
  summary: str,
  paths: arr(pathSchema),
  tip: str,
});

const milestoneSchema = obj({
  id: str,
  title: str,
  detail: str,
  type: { type: "string", enum: ["qualification", "certification", "skill", "project", "experience", "exam"] },
  duration: str,
  resource: str,
});

const phaseSchema = obj({
  id: str,
  title: str,
  timeframe: str,
  horizon: { type: "string", enum: ["short", "long"] },
  summary: str,
  milestones: arr(milestoneSchema),
});

const roadmapSchema = obj({
  pathTitle: str,
  overview: str,
  phases: arr(phaseSchema),
  alternatives: arr(obj({ title: str, why: str, stream: str })),
  encouragement: str,
});

const opportunitySchema = obj({
  id: str,
  title: str,
  type: {
    type: "string",
    enum: ["hackathon", "competition", "scholarship", "workshop", "internship", "olympiad"],
  },
  organizer: str,
  description: str,
  eligibility: str,
  deadline: str,
  deadlineText: str,
  link: str,
  matchReason: str,
  location: str,
});

const opportunitiesSchema = obj({
  intro: str,
  items: arr(opportunitySchema),
});

const weeklySchema = obj({
  focus: str,
  skills: arr(obj({ title: str, why: str, how: str, minutes: num })),
  project: obj({
    title: str,
    goal: str,
    steps: arr(str),
    timeNeeded: str,
    share: str,
  }),
  opportunity: obj({ title: str, why: str, action: str, deadline: str }),
  encouragement: str,
});

const nextStepSchema = obj({
  message: str,
  suggestions: arr(str),
});

// ---------------------------------------------------------------------------
// Validators
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDiscovery(value: unknown): value is DiscoveryResult {
  if (!isRecord(value) || !Array.isArray(value.paths)) return false;
  if (value.paths.length < 3) return false;
  if (typeof value.summary !== "string" || !value.summary.trim()) return false;
  return value.paths.slice(0, 3).every(path => {
    if (!isRecord(path)) return false;
    return (
      typeof path.title === "string" &&
      typeof path.why === "string" &&
      typeof path.dayInLife === "string" &&
      typeof path.salary === "string" &&
      typeof path.growth === "string" &&
      Array.isArray(path.focusSubjects) &&
      Array.isArray(path.skills) &&
      Array.isArray(path.whyPoints) &&
      path.whyPoints.length > 0 &&
      path.whyPoints.every(
        point => isRecord(point) && typeof point.answer === "string" && typeof point.link === "string"
      ) &&
      isRecord(path.stream) &&
      typeof path.stream.name === "string" &&
      typeof path.stream.subjects === "string"
    );
  });
}

function isRoadmap(value: unknown): value is Roadmap {
  if (!isRecord(value) || !Array.isArray(value.phases)) return false;
  if (!value.phases.every(isRecord)) return false;
  const phases = value.phases.filter(isRecord);
  if (phases.length < 2) return false;
  if (
    !phases.every(
      p =>
        Array.isArray(p.milestones) &&
        p.milestones.every(
          m =>
            isRecord(m) &&
            typeof m.title === "string" &&
            typeof m.detail === "string" &&
            typeof m.duration === "string"
        )
    )
  ) {
    return false;
  }
  const totalMilestones = phases.reduce(
    (sum, p) => sum + (Array.isArray(p.milestones) ? p.milestones.length : 0),
    0
  );
  const hasShort = phases.some(p => p.horizon === "short");
  const hasLong = phases.some(p => p.horizon === "long");
  return totalMilestones >= 6 && hasShort && hasLong && Array.isArray(value.alternatives);
}

function isOpportunities(value: unknown): value is OpportunityResult {
  if (!isRecord(value) || !Array.isArray(value.items) || value.items.length < 6) return false;
  if (
    !value.items.every(
      item => isRecord(item) && typeof item.title === "string" && typeof item.deadlineText === "string"
    )
  ) {
    return false;
  }
  const types = new Set(value.items.map(item => (isRecord(item) ? item.type : "")));
  return types.has("scholarship") && types.has("internship") && types.has("hackathon");
}

function isWeekly(value: unknown): value is WeeklyPlan {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.skills) &&
    value.skills.length >= 2 &&
    value.skills.every(
      skill =>
        isRecord(skill) &&
        typeof skill.title === "string" &&
        typeof skill.why === "string" &&
        typeof skill.how === "string"
    ) &&
    isRecord(value.project) &&
    typeof value.project.title === "string" &&
    typeof value.project.goal === "string" &&
    Array.isArray(value.project.steps) &&
    value.project.steps.every(step => typeof step === "string") &&
    isRecord(value.opportunity) &&
    typeof value.opportunity.title === "string" &&
    typeof value.opportunity.action === "string"
  );
}

function isNextStep(value: unknown): value is NextStep {
  return (
    isRecord(value) &&
    typeof value.message === "string" &&
    value.message.trim().length > 0 &&
    Array.isArray(value.suggestions)
  );
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function discover(
  name: string,
  answers: StudentAnswers,
  demo = false
): Promise<DiscoveryResult> {
  if (demo && demoCache) return demoCache.discovery;

  const prompt = `STUDENT: ${name || "the student"}, just finished Class 10 in India.
Their answers to 10 quick questions:
${answerLines(answers)}

Suggest exactly 3 career paths that genuinely fit these answers. At least ONE must be an emerging / new-age career (for example AI or data roles, cybersecurity, drone or EV technician, AR/VR or game design, UX design, space tech, robotics, climate or sustainability roles, health informatics, sports analytics). At least one should be reachable through a non-MPC stream, and the three should feel different from each other, not three versions of the same job.

Rules:
- whyPoints: 2-3 items. Each "answer" must copy ONE of the student's answers word for word (a single option, never two joined with "and"). Each "link" explains in one sentence why that answer points to this path. Do not invent answers they did not give.
- why: 2-3 warm sentences speaking directly to them ("you said...", "that's why...").
- stream: the stream/course to choose after Class 10. name must be one of MPC, BiPC, MEC, CEC, HEC, Commerce with Applied Maths, Arts/Humanities, Polytechnic Diploma, ITI, or another clearly named route. subjects lists the actual subjects. note mentions the entrance exam or next decision in one line.
- fitScore: integer 70-97 reflecting how strongly the answers match.
- id: short kebab-case unique id.
- emoji: one emoji that fits.
- category: 1-2 words (e.g. "Technology", "Health", "Design", "Business").
- salary: typical Indian starting range in ₹ LPA (be honest, say "approx.").
- growth: one sentence on where the field is heading in India.
- focusSubjects: 2-4 school subjects to strengthen now.
- skills: 3-4 skills to start learning this year.
- dayInLife: one vivid sentence about a normal working day.
- greeting: one short line using their name. summary: 2 sentences about what their answers reveal. tip: one practical line for this week.
- Simple English. No markdown inside strings.`;

  const result = await generateJson({
    prompt,
    schemaName: "career_discovery",
    schema: discoverySchema,
    validate: isDiscovery,
    maxTokens: 4096,
    thinkingBudget: 2048,
  });

  result.paths = result.paths.slice(0, 3).map((p, i) => ({
    ...p,
    id: p.id?.trim() || `path-${i + 1}`,
    emoji: p.emoji || "✨",
    fitScore: clampScore(p.fitScore, i),
  }));
  return result;
}

function clampScore(score: number, index: number): number {
  const fallback = [92, 87, 81][index] ?? 80;
  const n = typeof score === "number" && Number.isFinite(score) ? Math.round(score) : fallback;
  return Math.min(97, Math.max(70, n));
}

export async function roadmap(
  answers: StudentAnswers,
  path: CareerPath,
  demo = false
): Promise<Roadmap> {
  if (demo && demoCache?.roadmaps[path.id]) {
    return demoCache.roadmaps[path.id];
  }

  const prompt = `The student chose this career path:
${JSON.stringify({ title: path.title, stream: path.stream, skills: path.skills, why: path.why })}

Their answers:
${answerLines(answers)}

Build a step-by-step roadmap from today (just after Class 10) to 1-5 years from now.

Rules:
- Exactly 4 phases in this order: "This month", "Class 11-12", "After Class 12", "Years 1-5".
- horizon: "short" for the first phase, "long" for the last two; the Class 11-12 phase may be short or long.
- Each phase: 3-4 milestones, each with a unique kebab-case id, a clear title, one-sentence detail, type (qualification / certification / skill / project / experience / exam), a realistic duration, and a resource naming a free or affordable place to learn (e.g. NPTEL, SWAYAM, freeCodeCamp, YouTube channel, Coursera, Khan Academy, official scheme) — no invented URLs.
- The "This month" phase must be doable in the next 30 days and include at least one tiny project.
- Include the stream/course qualification, at least one certification, and at least two skills.
- alternatives: 2-3 related career pathways with why they also fit and the stream needed.
- overview: 2 sentences. encouragement: one short line.
- Simple English, no markdown inside strings.`;

  const result = await generateJson({
    prompt,
    schemaName: "career_roadmap",
    schema: roadmapSchema,
    validate: isRoadmap,
    maxTokens: 4096,
    thinkingBudget: 2048,
  });

  // Guarantee stable, unique milestone ids for the progress tracker.
  result.phases = result.phases.map((phase, pIndex) => ({
    ...phase,
    id: phase.id || `phase-${pIndex + 1}`,
    milestones: phase.milestones.map((m, mIndex) => ({
      ...m,
      id: m.id ? `${m.id}` : `phase-${pIndex + 1}-m${mIndex + 1}`,
    })),
  }));
  return result;
}

export async function opportunities(
  answers: StudentAnswers,
  path: CareerPath,
  demo = false
): Promise<OpportunityResult> {
  if (demo && demoCache?.opportunities[path.id]) {
    return demoCache.opportunities[path.id];
  }

  const today = new Date().toISOString().slice(0, 10);
  const prompt = `Today is ${today}. The student is in India, just after Class 10, aiming for: ${path.title}.
Their answers:
${answerLines(answers)}

List 8 real, currently running opportunities they could actually apply to in the next 12 months. You MUST include at least one of EACH type: hackathon, competition, scholarship, workshop, internship (Class 10-12 level). Use real programmes and organisers, for example IRIS National Fair, INSPIRE Awards MANAK, Atal Tinkering Marathon, Vidyarthi Vigyan Manthan, Indian Olympiads, Unstop / Devfolio / HackerEarth hackathons, Google Summer of Code's beginner resources, NMMS, Reliance Foundation, HDFC or Vidyasaarathi scholarships, ISRO YUVIKA, IISc / IIT open days, local university workshops — choose whatever genuinely matches the path. Do not invent fake organisations.

Rules:
- deadline: ISO date YYYY-MM-DD ONLY when the programme runs on a fixed annual month and you are reasonably confident of the next occurrence; prefix that date's deadlineText with "Approx.". Otherwise use an empty string.
- deadlineText: short human phrase, always present (e.g. "Approx. 15 Jan 2027" or "Applications usually open in January; check the official site").
- link: the official homepage if you are sure of it, otherwise an empty string.
- eligibility: one line about who can apply (age/class/board).
- matchReason: one line tying it to this student's answers or path.
- location: "Online" or a city/state.
- type: hackathon / competition / scholarship / workshop / internship / olympiad.
- id: short kebab-case unique id. intro: one warm sentence.
- Simple English.`;

  const result = await generateJson({
    prompt,
    schemaName: "career_opportunities",
    schema: opportunitiesSchema,
    validate: isOpportunities,
    maxTokens: 4096,
    thinkingBudget: 1536,
  });
  result.items = result.items.slice(0, 10).map((item, i) => ({
    ...item,
    id: item.id || `opp-${i + 1}`,
  }));
  return result;
}

export async function weeklyPlan(profile: ProfileSnapshot, demo = false): Promise<WeeklyPlan> {
  if (
    demo &&
    demoCache &&
    profile.completed.length === 0 &&
    profile.chosenPath?.id === demoCache.discovery.paths[0]?.id
  ) {
    return demoCache.weekly;
  }

  const prompt = `${profileBlock(profile)}

Create this week's action plan (Monday to Sunday, about 4-6 hours total).
Rules:
- focus: one short line naming the week's theme, tied to their next unfinished milestone.
- skills: exactly 2 skills to practise, each with a one-line reason, a concrete way to practise it, and minutes (20-90).
- project: one small project they can finish this week with 3-5 numbered steps, timeNeeded, and share (where to post it).
- opportunity: one real opportunity from their path to apply to this week, with a one-line why, the exact first action (e.g. "Create an account and fill the form"), and the deadline text.
- encouragement: one short, genuine line using their name.
- Simple English, no markdown inside strings.`;

  return generateJson({
    prompt,
    schemaName: "career_weekly_plan",
    schema: weeklySchema,
    validate: isWeekly,
    maxTokens: 2048,
    thinkingBudget: 1024,
  });
}

export async function chat(
  profile: ProfileSnapshot,
  messages: ChatMessage[]
): Promise<string> {
  const history = messages
    .slice(-10)
    .map(m => `${m.role === "user" ? "STUDENT" : "MENTOR"}: ${m.content}`)
    .join("\n");

  const prompt = `${profileBlock(profile)}

Recent conversation:
${history || "STUDENT: (new conversation)"}

Reply as Mentor to the student's last message.
Rules:
- Answer in simple English, at most about 150 words, in short paragraphs or a short list.
- Use their saved profile: mention their chosen path, their next milestone or their answers when it helps.
- Be concrete: names of courses, free resources, next actions. If a deadline or fee matters, say to check the official site.
- If they ask something unrelated to careers, gently bring it back.
- Never decide for them; offer options and ask what they want.
- No markdown headings, no bold text. Keep it chat-like.`;

  return generateText(prompt, 1200, 1024);
}

export async function nextStep(
  profile: ProfileSnapshot,
  completedTitle: string,
  completedDetail: string
): Promise<NextStep> {
  const prompt = `${profileBlock(profile)}

The student just ticked off this milestone: "${completedTitle}" — ${completedDetail}.

Suggest what to do next.
Rules:
- message: 2 short sentences congratulating them specifically and naming the next milestone from the roadmap.
- suggestions: 3 concrete things they could do this week, each under 12 words, phrased as options they can choose (not commands).
- Simple English.`;

  return generateJson({
    prompt,
    schemaName: "career_next_step",
    schema: nextStepSchema,
    validate: isNextStep,
    maxTokens: 1024,
    thinkingBudget: 512,
  });
}

