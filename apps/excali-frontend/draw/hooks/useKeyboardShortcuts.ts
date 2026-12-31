import type { CanvasActions } from "./useCanvasActions";
import { useEffect, useEffectEvent } from "react";
import type { SetShapes } from "../types";
import type { Selection } from "./useSelection";

const shortcuts = new Map<string, keyof CanvasActions>([
    ["z", "undo"],
    ["shift+z", "redo"],
    ["y", "redo"],
    ["c", "copy"],
    ["v", "paste"],
    ["d", "duplicate"],
]);

export function useKeyboardShortcuts(
    selection: Selection,
    setShapes: SetShapes,
    editing: boolean,
    actions: CanvasActions
) {
    const keyDown = useEffectEvent((event: KeyboardEvent) => {
        if (editing || event.defaultPrevented || event.isComposing) return;
        const target = event.target;
        if (
            target instanceof HTMLElement &&
            (target.isContentEditable ||
                target.closest(
                    "input,textarea,select,[role=textbox],[role=combobox],[role=spinbutton]"
                ))
        )
            return;

        if ((event.ctrlKey || event.metaKey) && !event.altKey) {
            const key = event.key.toLowerCase();
            const command = shortcuts.get(
                event.shiftKey ? "shift+" + key : key
            );
            if (!command) return;
            const run = actions[command];
            // Reserve undo/redo even at the ends of the canvas history.
            if (!run && command !== "undo" && command !== "redo") return;
            event.preventDefault();
            if (!event.repeat || command === "undo" || command === "redo")
                run?.();
            return;
        }
        if (event.key === "Escape") {
            selection.clear();
            return;
        }
        if (
            !selection.ids.length ||
            (event.key !== "Delete" && event.key !== "Backspace")
        )
            return;
        event.preventDefault();
        const deleted = new Set(selection.ids);
        setShapes((current) =>
            current.filter((shape) => !deleted.has(shape.id))
        );
        selection.clear();
    });
    useEffect(() => {
        window.addEventListener("keydown", keyDown);
        return () => window.removeEventListener("keydown", keyDown);
    }, []);
}
