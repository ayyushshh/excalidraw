# draw/components/ThemeToggle.tsx

[Study index](../README.md) · [Previous](30-TextEditor.md) · [Next](32-canvas.md) · [Open source](../../draw/components/ThemeToggle.tsx)

### Lines 1–4

Import React subscription and state hooks plus the two theme icons.

~~~text
  1 | import { useState, useSyncExternalStore } from "react";
  2 | import { Moon, Sun } from "lucide-react";
  3 | import type { Theme } from "../utils/shapeStyles";
  4 |
~~~

### Lines 5–16

Read a saved choice if available. A guarded lookup handles blocked storage and falls back to system preference.

~~~text
  5 | const preference = "canvas-theme";
  6 | function readTheme(): Theme {
  7 |     try {
  8 |         const saved = localStorage.getItem(preference);
  9 |         if (saved === "light" || saved === "dark") return saved;
 10 |     } catch {
 11 |         /* Storage may be disabled. */
 12 |     }
 13 |     return window.matchMedia("(prefers-color-scheme: dark)").matches
 14 |         ? "dark"
 15 |         : "light";
 16 | }
~~~

### Lines 17–22

Subscribe to system changes and return an unsubscribe function.

~~~text
 17 | function subscribe(update: () => void) {
 18 |     const query = window.matchMedia("(prefers-color-scheme: dark)");
 19 |     query.addEventListener("change", update);
 20 |     return () => query.removeEventListener("change", update);
 21 | }
 22 |
~~~

### Lines 23–31

The server snapshot starts light. On the client, an explicit local choice takes precedence.

~~~text
 23 | export function useTheme() {
 24 |     // SSR and the first hydration render use the same snapshot.
 25 |     const initial = useSyncExternalStore(
 26 |         subscribe,
 27 |         readTheme,
 28 |         (): Theme => "light"
 29 |     );
 30 |     const [choice, setChoice] = useState<Theme>();
 31 |     const theme = choice ?? initial;
~~~

### Lines 32–43

Toggle the choice immediately and try to persist it. A storage failure still leaves this session usable.

~~~text
 32 |     function toggle() {
 33 |         const next = theme === "light" ? "dark" : "light";
 34 |         setChoice(next);
 35 |         try {
 36 |             localStorage.setItem(preference, next);
 37 |         } catch {
 38 |             /* Still usable for this visit. */
 39 |         }
 40 |     }
 41 |     return { theme, toggle };
 42 | }
 43 |
~~~

### Lines 44–61

Describe the destination theme in the accessible name. Prevent mouse focus stealing before switching.

~~~text
 44 | export default function ThemeToggle({
 45 |     theme,
 46 |     toggle,
 47 | }: ReturnType<typeof useTheme>) {
 48 |     const label =
 49 |         theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
 50 |     return (
 51 |         <button
 52 |             className="surface theme-toggle"
 53 |             aria-label={label}
 54 |             title={label}
 55 |             onMouseDown={(event) => event.preventDefault()}
 56 |             onClick={toggle}
 57 |         >
 58 |             {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
 59 |         </button>
 60 |     );
 61 | }
~~~

[Study index](../README.md) · [Previous](30-TextEditor.md) · [Next](32-canvas.md)
