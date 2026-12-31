import type { Shape, Style, Tool } from "../types";

export type Theme = "dark" | "light";
export type Kind = Shape["type"];

export const toolKinds: Partial<Record<Tool, Kind>> = {
    Rectangle: "rect",
    Circle: "circle",
    Diamond: "diamond",
    Line: "line",
    Arrow: "arrow",
    Pencil: "pencil",
    Text: "text",
};

export const widths = [1, 2, 5] as const;
export const fontSizes = [14, 18, 26, 36] as const;
export const fonts = {
    handwritten: '"Caveat", "Segoe Print", "Comic Sans MS", cursive',
    sans: "Arial, sans-serif",
    mono: '"Courier New", monospace',
};

export function defaultStyle(theme: Theme): Style {
    return {
        color: theme === "dark" ? "#ffffff" : "#17171c",
        fill: "transparent",
        strokeWidth: 2,
        strokeStyle: "solid",
        roughness: "architect",
        edge: "rounded",
        opacity: 100,
        fontSize: 18,
        fontFamily: "handwritten",
        fontWeight: "normal",
        align: "left",
    };
}

const strokeKeys = ["color", "strokeWidth", "strokeStyle", "opacity"] as const;
const geometricKeys = [...strokeKeys, "roughness"] as const;
const polygonKeys = [...geometricKeys, "fill", "edge"] as const;

// The same allowlist drives the panel, creation and updates.
export const capabilities: Record<Kind, readonly (keyof Style)[]> = {
    rect: polygonKeys,
    diamond: polygonKeys,
    circle: [...geometricKeys, "fill"],
    line: geometricKeys,
    arrow: geometricKeys,
    pencil: strokeKeys,
    text: ["color", "fontFamily", "fontSize", "fontWeight", "align", "opacity"],
    image: ["opacity"],
};

function copyField<K extends keyof Style>(
    target: Partial<Style>,
    source: Partial<Style>,
    key: K
) {
    if (source[key] !== undefined) target[key] = source[key];
}

export function styleOf(shape: Shape): Style {
    // Old drawings inherit only the fields they lack.
    const style = defaultStyle("dark");
    for (const key of capabilities[shape.type]) copyField(style, shape, key);
    if (style.fontWeight === "extra-bold") style.fontWeight = "bold";
    return style;
}

export function applyStyle(shape: Shape, patch: Partial<Style>): Shape {
    const supported: Partial<Style> = {};
    for (const key of capabilities[shape.type])
        copyField(supported, patch, key);
    return { ...shape, ...supported };
}

export function opacityOf(value = 100) {
    return Math.max(0, Math.min(100, value)) / 100;
}

export function cornerRadius(style: Style, width: number, height: number) {
    return style.edge === "sharp" ? 0 : Math.min(12, width / 2, height / 2);
}

export function strokeProps(style: Style) {
    const { strokeWidth: width, strokeStyle } = style;
    const dash =
        strokeStyle === "dashed"
            ? [width * 4 + 4, width * 2 + 3]
            : strokeStyle === "dotted"
              ? [0.1, width * 2 + 3]
              : [];
    return {
        stroke: style.color,
        strokeWidth: width,
        dash,
        lineCap: "round" as const,
    };
}

// Measure the same text box for Konva and the HTML editor, including multiline text.
let measureContext: CanvasRenderingContext2D | null = null;
export function textLayout(value: string, style: Style) {
    const fontFamily = fonts[style.fontFamily];
    const weight = style.fontWeight === "normal" ? "normal" : "bold";
    measureContext ??= document.createElement("canvas").getContext("2d");
    let width = style.fontSize * 8;
    if (measureContext) {
        measureContext.font =
            weight + " " + style.fontSize + "px " + fontFamily;
        for (const line of value.split("\n"))
            width = Math.max(width, measureContext.measureText(line).width + 3);
    }
    return { fontFamily, weight, width: Math.ceil(width) };
}

export type LayerMove = "back" | "backward" | "forward" | "front";
export function reorder(shapes: Shape[], id: string, move: LayerMove) {
    const index = shapes.findIndex((shape) => shape.id === id);
    if (index < 0) return shapes;
    const last = shapes.length - 1;
    const targets = {
        back: 0,
        backward: Math.max(0, index - 1),
        forward: Math.min(last, index + 1),
        front: last,
    };
    if (index === targets[move]) return shapes;
    const next = shapes.slice();
    next.splice(index, 1);
    next.splice(targets[move], 0, shapes[index]);
    return next;
}

// A group exposes only keys supported by every member.
export function selectionStyles(selected: Shape[]) {
    const styles = selected.map(styleOf);
    const keys = selected.length
        ? capabilities[selected[0].type].filter((key) =>
              selected.every((shape) => capabilities[shape.type].includes(key))
          )
        : [];
    const mixed = new Set(
        keys.filter((key) =>
            styles.some((style) => style[key] !== styles[0][key])
        )
    );
    return { keys, mixed, first: styles[0] };
}
