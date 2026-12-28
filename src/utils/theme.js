/**
 * Production theme manager: follows device default (`prefers-color-scheme`)
 * with optional user override ('system' | 'light' | 'dark').
 */
export const THEME_KEY = 'vetspace_theme_v1';

export function getSavedThemeMode() {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return ['system', 'light', 'dark'].includes(val) ? val : 'system';
  } catch {
    return 'system';
  }
}

export function getSystemPrefersDark() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(mode = 'system') {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  return getSystemPrefersDark() ? 'dark' : 'light';
}

export function applyTheme(mode = 'system') {
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  if (resolved === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');
  root.style.colorScheme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', resolved === 'dark' ? '#0c1413' : '#0f766e');
  }
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // ignore
  }
  return resolved;
}
