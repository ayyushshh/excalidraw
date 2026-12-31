import { useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import type { Theme } from "../utils/shapeStyles";

const preference = "canvas-theme";
function readTheme(): Theme {
    try {
        const saved = localStorage.getItem(preference);
        if (saved === "light" || saved === "dark") return saved;
    } catch {
        /* Storage may be disabled. */
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}
function subscribe(update: () => void) {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
}

export function useTheme() {
    // SSR and the first hydration render use the same snapshot.
    const initial = useSyncExternalStore(
        subscribe,
        readTheme,
        (): Theme => "light"
    );
    const [choice, setChoice] = useState<Theme>();
    const theme = choice ?? initial;
    function toggle() {
        const next = theme === "light" ? "dark" : "light";
        setChoice(next);
        try {
            localStorage.setItem(preference, next);
        } catch {
            /* Still usable for this visit. */
        }
    }
    return { theme, toggle };
}

export default function ThemeToggle({
    theme,
    toggle,
}: ReturnType<typeof useTheme>) {
    const label =
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    return (
        <button
            className="surface theme-toggle"
            aria-label={label}
            title={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={toggle}
        >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
    );
}
