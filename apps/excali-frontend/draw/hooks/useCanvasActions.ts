import { useRef, useState } from "react";
import { createShapeId, type Shape } from "../types";
import { cloneShapes, selectedShapes } from "../utils/clipboard";
import type { Selection } from "./useSelection";
import type { useHistory } from "./useHistory";

export function useCanvasActions(
    history: ReturnType<typeof useHistory>,
    selection: Selection,
    scale: number,
    activatePointer: () => void
) {
    const [clipboard, setClipboard] = useState<Shape[]>([]);
    const pasteCount = useRef(0);
    const selected = selectedShapes(history.shapes, selection.ids);

    function copy() {
        setClipboard(selected);
        pasteCount.current = 0;
    }

    function insert(source: Shape[], step: number) {
        // Generate IDs outside React updaters, which can be replayed in Strict Mode.
        const copies = cloneShapes(source, (20 * step) / scale, createShapeId);
        activatePointer();
        history.setShapes((current) => [...current, ...copies]);
        selection.setIds(copies.map((shape) => shape.id));
    }

    return {
        undo: history.canUndo
            ? () => {
                  activatePointer();
                  history.undo();
              }
            : null,
        redo: history.canRedo
            ? () => {
                  activatePointer();
                  history.redo();
              }
            : null,
        copy: selected.length ? copy : null,
        paste: clipboard.length
            ? () => insert(clipboard, ++pasteCount.current)
            : null,
        duplicate: selected.length ? () => insert(selected, 1) : null,
    };
}

export type CanvasActions = ReturnType<typeof useCanvasActions>;
