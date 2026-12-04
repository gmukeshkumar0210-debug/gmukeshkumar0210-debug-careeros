/**
 * Privacy preferences for CareerOS.
 *
 * Currently a single switch: whether emails and phone numbers typed into the
 * career agent are masked before they leave the device. The preference lives in
 * localStorage so it survives reloads and is shared across every component via
 * a tiny external store (no provider needed).
 */
import { useSyncExternalStore } from "react";

/** localStorage key holding the PII masking preference. */
export const PII_MASKING_KEY = "careeros.privacy.maskPii";

/** Event dispatched on window when the preference changes. */
const PII_MASKING_EVENT = "careeros:privacy-changed";

/**
 * Read the current preference.
 *
 * @returns True when the agent should mask emails and phone numbers.
 */
export function isPiiMaskingEnabled(): boolean {
  try {
    return window.localStorage.getItem(PII_MASKING_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Persist the preference and notify subscribers. Never throws.
 *
 * @param enabled New preference value.
 */
export function setPiiMaskingEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(PII_MASKING_KEY, enabled ? "1" : "0");
  } catch {
    // Private mode or a full quota: the switch still works for this session.
  }
  window.dispatchEvent(new Event(PII_MASKING_EVENT));
}

function subscribe(callback: () => void): () => void {
  window.addEventListener(PII_MASKING_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PII_MASKING_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/**
 * Mask a display name: keep the first letter and hide the rest.
 *
 * @param name Student name as typed.
 * @returns Masked name such as `A•••`, or "Student" when empty.
 */
export function maskDisplayName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "Student";
  return `${trimmed.slice(0, 1).toUpperCase()}•••`;
}

/**
 * React hook exposing the PII masking preference.
 *
 * @returns A tuple of the current value and a setter.
 */
export function usePiiMasking(): [boolean, (enabled: boolean) => void] {
  const enabled = useSyncExternalStore(
    subscribe,
    isPiiMaskingEnabled,
    () => false
  );
  return [enabled, setPiiMaskingEnabled];
}
