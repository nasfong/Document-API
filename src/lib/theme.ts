export type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "docs-theme";

/**
 * Inlined in <head> so it runs before first paint; without it a dark-mode
 * reader sees a flash of the light page on every load. Must stay
 * dependency-free and synchronous.
 *
 * The `pageshow` part covers Back/Forward: the browser can restore a page
 * from memory that was drawn before the theme was changed.
 */
export const themeScript = `
(function () {
  function apply() {
    try {
      var stored = localStorage.getItem(${JSON.stringify(STORAGE_KEY)});
      var dark = stored === "dark" || ((!stored || stored === "system") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
    } catch (e) {}
  }
  apply();
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) apply();
  });
})();
`;

export function applyTheme(theme: Theme) {
  const dark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function readTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

export function saveTheme(theme: Theme) {
  localStorage.setItem(STORAGE_KEY, theme);
  applyTheme(theme);
}
