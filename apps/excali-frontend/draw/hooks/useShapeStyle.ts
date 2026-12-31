import { useState } from "react";
import type { Shape, Style, Tool, SetShapes } from "../types";
import {
    applyStyle,
    capabilities,
    defaultStyle,
    reorder,
    styleOf,
    toolKinds,
    type Kind,
    type LayerMove,
    type Theme,
} from "../utils/shapeStyles";

export function useShapeStyle(
    tool: Tool,
    theme: Theme,
    shapes: Shape[],
    selectedId: string | null,
    setShapes: SetShapes
) {
    // Store only deliberate overrides so untouched tools follow the active theme.
    const [defaults, setDefaults] = useState<
        Partial<Record<Kind, Partial<Style>>>
    >({});
    const index = shapes.findIndex((shape) => shape.id === selectedId);
    const selected = shapes[index];
    const kind = selected?.type ?? toolKinds[tool];
    const style = selected
        ? styleOf(selected)
        : { ...defaultStyle(theme), ...(kind ? defaults[kind] : {}) };

    function change<K extends keyof Style>(key: K, value: Style[K]) {
        if (!kind || !capabilities[kind].includes(key)) return;
        const patch = { [key]: value };
        if (selected) {
            setShapes((current) =>
                current.map((shape) =>
                    shape.id === selected.id ? applyStyle(shape, patch) : shape
                )
            );
        } else {
            setDefaults((current) => ({
                ...current,
                [kind]: { ...current[kind], ...patch },
            }));
        }
    }

    function move(move: LayerMove) {
        if (selected)
            setShapes((current) => reorder(current, selected.id, move));
    }
    return { kind, style, change, move, index, count: shapes.length };
}
export type ShapeControls = ReturnType<typeof useShapeStyle>;
