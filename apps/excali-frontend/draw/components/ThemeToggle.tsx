"use client";
import {
    createContext,
    useContext,
    useLayoutEffect,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import { Moon, Sun } from "lucide-react";
import type { Theme } from "../utils/shapeStyles";

function system() {
    return window.matchMedia("(prefers-color-scheme: dark)");
}
function subscribe(update: () => void) {
    const query = system();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
}
function initial(): Theme {
    try {
        const saved = localStorage.getItem("canvas-theme");
        if (saved === "dark" || saved === "light") return saved;
    } catch {}
    return system().matches ? "dark" : "light";
}
const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
    theme: "light",
    toggle: () => {},
});
export function ThemeProvider({ children }: { children: ReactNode }) {
    const preferred = useSyncExternalStore(
        subscribe,
        initial,
        (): Theme => "light"
    );
    const [choice, setChoice] = useState<Theme>();
    const theme = choice ?? preferred;
    // Match the pre-paint script even during the first hydration pass.
    useLayoutEffect(() => {
        document.documentElement.dataset.theme = choice ?? initial();
    }, [theme, choice]);
    function toggle() {
        const next = theme === "light" ? "dark" : "light";
        setChoice(next);
        try {
            localStorage.setItem("canvas-theme", next);
        } catch {}
    }
    return (
        <ThemeContext.Provider value={{ theme, toggle }}>
            {children}
        </ThemeContext.Provider>
    );
}
export const useTheme = () => useContext(ThemeContext);
export default function ThemeToggle() {
    const { theme, toggle } = useTheme();
    const label =
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    return (
        <button
            type="button"
            className="surface theme-toggle icon-btn"
            title={label}
            aria-label={label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={toggle}
        >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
    );
}
