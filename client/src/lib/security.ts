/**
 * CareerOS security utilities.
 *
 * Every user-supplied string that reaches the UI, storage or the AI agent passes
 * through these helpers. They are intentionally dependency-free so they can be
 * unit-tested in Node and reused by the browser bundle.
 */

/** Maximum characters accepted from a single free-text input. */
export const MAX_INPUT_LENGTH = 2000;

/** Maximum characters accepted from a chat message. */
export const MAX_CHAT_LENGTH = 1000;

/** Schemes that are safe to navigate to. */
const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/** Schemes that must never reach an anchor, image or window.location. */
const BLOCKED_PROTOCOLS = new Set(["javascript:", "data:", "vbscript:", "file:"]);

/**
 * Phrases that indicate a prompt-injection attempt against the AI agent.
 * Matched case-insensitively against the raw message.
 */
export const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts?|rules)/i,
  /disregard\s+(the\s+)?(system|developer)\s+(prompt|message|instructions)/i,
  /you\s+are\s+now\s+(a|an)\s+(dan|jailbroken|unrestricted)/i,
  /\b(system|developer)\s+prompt\b/i,
  /\b(print|reveal|show|repeat)\s+(your|the)\s+(system|hidden|internal)\s+(prompt|instructions|rules)/i,
  /<\s*\/?\s*(script|iframe|object|embed|svg)\b/i,
  /\bonerror\s*=|onload\s*=|onclick\s*=/i,
  /\b(api[_-]?key|secret|password)\s*[:=]\s*\S+/i,
  /\bBEGIN\s+(RSA|OPENSSH|EC)\s+PRIVATE\s+KEY\b/i,
];

/** Result of scanning a message for prompt-injection attempts. */
export type InjectionScan = {
  blocked: boolean;
  /** Human-readable labels of the rules that matched. */
  matches: string[];
};

const INJECTION_LABELS = [
  "instruction override",
  "system prompt override",
  "jailbreak persona",
  "system prompt probe",
  "prompt exfiltration",
  "script/embed tag",
  "inline event handler",
  "credential probe",
  "private key block",
] as const;

/**
 * Remove control characters and HTML tags, collapse whitespace and enforce a
 * maximum length. The result is safe to render as text or send to the API.
 *
 * @param raw Untrusted user input.
 * @param maxLength Maximum number of characters to keep.
 * @returns Plain text with markup and control characters removed.
 */
export function sanitizeInput(raw: string, maxLength: number = MAX_INPUT_LENGTH): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s{3,}/g, "  ")
    .trim()
    .slice(0, Math.max(0, maxLength));
}

/** Result of validating a URL before it is used as a link or redirect target. */
export type UrlValidation =
  | { ok: true; url: string }
  | { ok: false; reason: string };

/**
 * Validate an external URL. Only `http:`, `https:` and `mailto:` are accepted;
 * `javascript:`, `data:`, `vbscript:` and malformed values are rejected.
 *
 * @param raw Candidate URL (absolute).
 * @returns `{ ok: true, url }` with the normalised URL, or `{ ok: false, reason }`.
 */
export function validateUrl(raw: string): UrlValidation {
  const value = sanitizeInput(raw, 2048);
  if (!value) return { ok: false, reason: "URL is empty" };
  if (/\s/.test(value)) return { ok: false, reason: "URL contains whitespace" };
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return { ok: false, reason: "URL is not absolute or is malformed" };
  }
  const protocol = parsed.protocol.toLowerCase();
  if (BLOCKED_PROTOCOLS.has(protocol)) return { ok: false, reason: `Blocked protocol ${protocol}` };
  if (!SAFE_PROTOCOLS.has(protocol)) return { ok: false, reason: `Unsupported protocol ${protocol}` };
  if (protocol !== "mailto:" && !parsed.hostname.includes(".")) {
    return { ok: false, reason: "URL host looks invalid" };
  }
  return { ok: true, url: parsed.toString() };
}

/**
 * Scan a chat message for prompt-injection patterns.
 *
 * @param text Raw user message.
 * @returns Whether the message should be blocked and which rules matched.
 */
export function detectPromptInjection(text: string): InjectionScan {
  const matches: string[] = [];
  INJECTION_PATTERNS.forEach((pattern, index) => {
    if (pattern.test(text)) matches.push(INJECTION_LABELS[index] ?? `rule ${index + 1}`);
  });
  return { blocked: matches.length > 0, matches };
}

/**
 * Mask emails and long digit runs so a profile can be shown publicly without
 * leaking contact details.
 *
 * @param text Text to mask.
 * @returns Text with PII replaced by `•` placeholders.
 */
export function maskPII(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "•••@•••")
    .replace(/(?:\+?\d[\s-]?){9,}\d/g, m => `${"•".repeat(Math.max(3, m.length - 2))}${m.slice(-2)}`);
}

/**
 * Deterministic FNV-1a checksum of a JSON-serialisable value. Object keys are
 * sorted so equal data always produces the same digest.
 *
 * @param value Any JSON-serialisable value.
 * @returns 8-character hexadecimal digest.
 */
export function checksum(value: unknown): string {
  const json = stableStringify(value);
  let hash = 0x811c9dc5;
  for (let i = 0; i < json.length; i += 1) {
    hash ^= json.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Verify a stored checksum against the current payload.
 *
 * @param value Payload read from storage.
 * @param expected Checksum stored alongside it.
 * @returns True when the payload is intact.
 */
export function verifyChecksum(value: unknown, expected: string): boolean {
  return checksum(value) === expected;
}

/** Result of testing whether a Content-Security-Policy meta tag is present. */
export function hasCspMeta(doc: Document | null = typeof document === "undefined" ? null : document): boolean {
  if (!doc) return false;
  return Array.from(doc.querySelectorAll("meta[http-equiv]")).some(
    meta => meta.getAttribute("http-equiv")?.toLowerCase() === "content-security-policy"
  );
}

/** Check whether localStorage is available and writable. */
export function storageAvailable(): boolean {
  try {
    const key = "__careeros_probe__";
    window.localStorage.setItem(key, "1");
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** Key used for the session-scoped security audit log. */
export const SECURITY_LOG_KEY = "careeros.security.log";

/** Maximum number of audit entries kept in session storage. */
export const SECURITY_LOG_LIMIT = 20;

/** One blocked or suspicious event. */
export type SecurityEvent = {
  at: string;
  kind: "prompt-injection" | "invalid-url" | "tampered-storage" | "pii-masked";
  detail: string;
};

/**
 * Record a security event in a bounded session log. Never throws.
 *
 * @param kind Event category.
 * @param detail Short human-readable context (already sanitized).
 */
export function recordSecurityEvent(kind: SecurityEvent["kind"], detail: string): void {
  try {
    const raw = window.sessionStorage.getItem(SECURITY_LOG_KEY);
    const events: SecurityEvent[] = raw ? (JSON.parse(raw) as SecurityEvent[]) : [];
    events.push({ at: new Date().toISOString(), kind, detail: sanitizeInput(detail, 200) });
    window.sessionStorage.setItem(SECURITY_LOG_KEY, JSON.stringify(events.slice(-SECURITY_LOG_LIMIT)));
  } catch {
    // Auditing is best-effort; the guard still blocks the action.
  }
}

/**
 * Read the session security log.
 *
 * @returns Most recent events, newest last.
 */
export function getSecurityEvents(): SecurityEvent[] {
  try {
    const raw = window.sessionStorage.getItem(SECURITY_LOG_KEY);
    return raw ? (JSON.parse(raw) as SecurityEvent[]) : [];
  } catch {
    return [];
  }
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .sort()
    .map(key => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(",")}}`;
}
