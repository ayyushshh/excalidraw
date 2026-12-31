import type { Shape, SetShapes } from "../types";

export type HistoryState = {
    past: Shape[][];
    present: Shape[];
    future: Shape[][];
    gesture: symbol | null;
};

export const initialHistory: HistoryState = {
    past: [],
    present: [],
    future: [],
    gesture: null,
};

type Action =
    | { type: "edit"; update: Parameters<SetShapes>[0]; gesture: symbol | null }
    | { type: "undo" }
    | { type: "redo" };

// Shape updates are immutable. Unchanged objects, image URLs and paths can be shared.
function unchanged(a: Record<string, unknown>, b: Record<string, unknown>) {
    return (
        a === b ||
        (Object.keys(a).length === Object.keys(b).length &&
            Object.entries(a).every(([key, value]) => Object.is(value, b[key])))
    );
}

export function historyReducer(
    state: HistoryState,
    action: Action
): HistoryState {
    const { past, present, future } = state;
    if (action.type === "undo") {
        const previous = past.at(-1);
        if (!previous) return state;
        return {
            past: past.slice(0, -1),
            present: previous,
            future: [...future, present],
            gesture: null,
        };
    }
    if (action.type === "redo") {
        const next = future.at(-1);
        if (!next) return state;
        return {
            past: [...past, present],
            present: next,
            future: future.slice(0, -1),
            gesture: null,
        };
    }
    const { update, gesture } = action;
    const next = typeof update === "function" ? update(present) : update;
    if (
        next.length === present.length &&
        next.every((shape, i) => unchanged(shape, present[i]))
    )
        return state;

    // Only the first frame of an eraser swipe or handle drag saves the old drawing.
    const continuing = gesture !== null && gesture === state.gesture;
    return {
        past: continuing ? past : [...past, present].slice(-100),
        present: next,
        future: [],
        gesture,
    };
}
