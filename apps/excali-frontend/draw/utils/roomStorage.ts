import type { Shape } from "../types";

export function roomKey(roomId: string) {
    return "excali:drawing:v1:" + roomId;
}

function record(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function point(value: unknown) {
    return (
        record(value) && Number.isFinite(value.x) && Number.isFinite(value.y)
    );
}

function allowed(value: unknown, choices: string[]) {
    return typeof value === "string" && choices.includes(value);
}

// Storage can contain incomplete JSON or objects from an incompatible editor.
function validShape(value: unknown): value is Shape {
    if (!record(value) || typeof value.id !== "string" || !value.id)
        return false;
    if (
        (value.type !== "image" || value.color !== undefined) &&
        typeof value.color !== "string"
    )
        return false;
    if (value.opacity !== undefined && !Number.isFinite(value.opacity))
        return false;
    if (value.strokeWidth !== undefined && !Number.isFinite(value.strokeWidth))
        return false;
    if (
        value.roughness !== undefined &&
        !allowed(value.roughness, ["architect", "artist", "cartoonist"])
    )
        return false;
    if (
        value.strokeStyle !== undefined &&
        !allowed(value.strokeStyle, ["solid", "dashed", "dotted"])
    )
        return false;
    if (value.edge !== undefined && !allowed(value.edge, ["sharp", "rounded"]))
        return false;
    if (value.fill !== undefined && typeof value.fill !== "string")
        return false;
    if (value.type === "arrow" || value.type === "line") {
        return (
            [value.x1, value.y1, value.x2, value.y2, value.strokeWidth].every(
                Number.isFinite
            ) &&
            (value.bend === undefined ||
                (value.type === "arrow" && point(value.bend)))
        );
    }
    if (!point(value)) return false;
    switch (value.type) {
        case "rect":
        case "diamond":
        case "circle":
        case "image":
            return (
                Number.isFinite(value.width) &&
                Number.isFinite(value.height) &&
                (value.type !== "image" ||
                    (typeof value.src === "string" &&
                        value.src.startsWith("data:image/")))
            );
        case "pencil":
            return (
                Number.isFinite(value.strokeWidth) &&
                Array.isArray(value.points) &&
                value.points.length >= 4 &&
                value.points.length % 2 === 0 &&
                value.points.every(Number.isFinite)
            );
        case "text":
            return (
                typeof value.text === "string" &&
                Number.isFinite(value.fontSize) &&
                allowed(value.fontWeight, ["normal", "bold", "extra-bold"]) &&
                (value.align === undefined ||
                    allowed(value.align, ["left", "center", "right"])) &&
                (value.fontFamily === undefined ||
                    allowed(value.fontFamily, ["handwritten", "sans", "mono"]))
            );
        default:
            return false;
    }
}

export function readRoom(
    storage: Pick<Storage, "getItem">,
    roomId: string
): Shape[] {
    const raw = storage.getItem(roomKey(roomId));
    if (raw === null) return [];
    const data: unknown = JSON.parse(raw);
    if (
        !Array.isArray(data) ||
        !data.every(validShape) ||
        new Set(data.map((shape) => shape.id)).size !== data.length
    ) {
        throw new Error("Invalid saved drawing");
    }
    return data;
}

export function saveRoom(
    storage: Pick<Storage, "setItem">,
    roomId: string,
    shapes: Shape[]
) {
    storage.setItem(roomKey(roomId), JSON.stringify(shapes));
}
