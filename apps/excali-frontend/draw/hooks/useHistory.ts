import { useCallback, useEffect, useReducer, useRef } from "react";
import type { SetShapes, Shape } from "../types";
import { historyReducer, initialHistory } from "../utils/history";

export function useHistory(initialShapes: Shape[]) {
    const [state, dispatch] = useReducer(historyReducer, {
        ...initialHistory,
        present: initialShapes,
    });
    const gesture = useRef<symbol | null>(null);

    useEffect(() => {
        // A release outside the canvas must also end the edit.
        function end() {
            gesture.current = null;
        }
        window.addEventListener("touchend", end);
        window.addEventListener("mouseup", end);
        window.addEventListener("pointercancel", end);
        window.addEventListener("blur", end);
        return () => {
            window.removeEventListener("touchend", end);
            window.removeEventListener("mouseup", end);
            window.removeEventListener("pointercancel", end);
            window.removeEventListener("blur", end);
        };
    }, []);

    const setShapes = useCallback<SetShapes>((update) => {
        dispatch({ type: "edit", update, gesture: gesture.current });
    }, []);

    return {
        shapes: state.present,
        setShapes,
        beginGesture: () => {
            gesture.current = Symbol();
        },
        canUndo: state.past.length > 0,
        canRedo: state.future.length > 0,
        undo: () => dispatch({ type: "undo" }),
        redo: () => dispatch({ type: "redo" }),
    };
}
