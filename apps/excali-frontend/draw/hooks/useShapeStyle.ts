import { useState } from "react";
import type { Shape, Style, Tool, SetShapes } from "../types";
import {
    applyStyle,
    capabilities,
    defaultStyle,
    reorder,
    selectionStyles,
    toolKinds,
    type Kind,
    type LayerMove,
    type Theme,
} from "../utils/shapeStyles";

export function useShapeStyle(
    tool: Tool,
    theme: Theme,
    shapes: Shape[],
    ids: string[],
    setShapes: SetShapes
) {
    // Store only deliberate overrides so untouched tools follow the active theme.
    const [defaults, setDefaults] = useState<
        Partial<Record<Kind, Partial<Style>>>
    >({});
    const idSet = new Set(ids);
    const selected = shapes.filter((shape) => idSet.has(shape.id));
    const index = selected.length === 1 ? shapes.indexOf(selected[0]) : -1;
    const kind = selected[0]?.type ?? toolKinds[tool];
    const summary = selectionStyles(selected);
    const style = summary.first ?? {
        ...defaultStyle(theme),
        ...(kind ? defaults[kind] : {}),
    };
    const keys = selected.length
        ? summary.keys
        : kind
          ? capabilities[kind]
          : [];

    function change<K extends keyof Style>(key: K, value: Style[K]) {
        if (!kind || !keys.includes(key)) return;
        const patch = { [key]: value };
        if (selected.length) {
            setShapes((current) =>
                current.map((shape) =>
                    idSet.has(shape.id) ? applyStyle(shape, patch) : shape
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
        if (selected.length === 1)
            setShapes((current) => reorder(current, selected[0].id, move));
    }
    return {
        kind,
        style,
        keys,
        mixed: summary.mixed,
        selectedCount: selected.length,
        change,
        move,
        index,
        count: shapes.length,
    };
}
export type ShapeControls = ReturnType<typeof useShapeStyle>;
