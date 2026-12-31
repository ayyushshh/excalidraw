import { useCallback, useEffect, useRef, useState } from "react";
import type { Shape } from "../types";
import { readRoom, saveRoom } from "../utils/roomStorage";
import { useHistory } from "./useHistory";

function load(roomId: string) {
    try {
        const shapes =
            typeof window === "undefined"
                ? []
                : readRoom(window.localStorage, roomId);
        return { shapes, error: null };
    } catch {
        // Never overwrite a saved drawing we couldn't read.
        return {
            shapes: [],
            error: "Could not load this room. Autosave is paused to protect the saved drawing.",
        };
    }
}

export function useRoomDrawing(roomId: string) {
    // The page keys the editor by room. Restore once, before tracking edits.
    const [initial] = useState(() => load(roomId));
    const history = useHistory(initial.shapes);
    const [saveError, setSaveError] = useState<string | null>(null);
    const lastSaved = useRef<Shape[] | null>(initial.shapes);
    const pending = useRef<Shape[] | null>(null);

    const flush = useCallback(() => {
        const shapes = pending.current;
        if (!shapes) return;
        try {
            saveRoom(window.localStorage, roomId, shapes);
            lastSaved.current = shapes;
            pending.current = null;
            setSaveError(null);
        } catch {
            lastSaved.current = null;
            setSaveError(
                "Changes are not saved. Check browser storage or remove large images."
            );
        }
    }, [roomId]);

    useEffect(() => {
        window.addEventListener("pagehide", flush);
        return () => {
            window.removeEventListener("pagehide", flush);
            flush();
        };
    }, [flush]);

    useEffect(() => {
        if (initial.error) return;
        pending.current =
            history.shapes === lastSaved.current ? null : history.shapes;
        if (!pending.current) return;
        // Batch continuous handle, slider and eraser updates.
        const timer = window.setTimeout(flush, 250);
        return () => window.clearTimeout(timer);
    }, [history.shapes, initial, flush]);

    return { history, storageError: initial.error ?? saveError };
}
