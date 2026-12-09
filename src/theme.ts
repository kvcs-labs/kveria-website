/**
 * Synchronous pre-paint theme preference helper to avoid light/dark FOUC
 * without requiring `'unsafe-inline'` scripts under strict CSP.
 */

/** Supported explicit user theme overrides stored in `localStorage`. */
export type ThemePreference = "system" | "light" | "dark";

/** Storage key used to persist theme selection across page loads. */
export const THEME_STORAGE_KEY = "kveria.theme";

/**
 * Reads the persisted theme preference from `localStorage` safely.
 *
 * @returns `"light"`, `"dark"`, or `"system"` when unset or storage is unavailable.
 */
export function readSavedTheme(): ThemePreference {
  try {
    if (typeof localStorage === "undefined") {
      return "system";
    }
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // Ignore storage unavailability under restricted contexts.
  }
  return "system";
}

/**
 * Applies the selected theme override onto `document.documentElement.dataset.theme`
 * and persists it safely in `localStorage`.
 *
 * @param theme Desired theme preference (`"system"`, `"light"`, or `"dark"`).
 */
export function applyThemePreference(theme: ThemePreference): void {
  if (typeof document !== "undefined") {
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    } else {
      delete document.documentElement.dataset.theme;
    }
  }

  try {
    if (typeof localStorage !== "undefined") {
      if (theme === "light" || theme === "dark") {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } else {
        localStorage.removeItem(THEME_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage unavailability under restricted contexts.
  }
}

/**
 * Applies any saved theme preference immediately during head parsing before first paint.
 */
export function bootstrapSavedTheme(): void {
  const saved = readSavedTheme();
  if (
    typeof document !== "undefined" &&
    (saved === "light" || saved === "dark")
  ) {
    document.documentElement.dataset.theme = saved;
  }
}

if (typeof document !== "undefined") {
  bootstrapSavedTheme();
}
