import type { Shape } from "../types";

// Filter the drawing in layer order, even when the user Shift-clicks in reverse.
export function selectedShapes(shapes: Shape[], ids: string[]) {
    const selected = new Set(ids);
    return shapes.filter((shape) => selected.has(shape.id));
}

export function cloneShapes(
    source: Shape[],
    offset: number,
    createId: () => string
): Shape[] {
    return source.map((shape): Shape => {
        const id = createId();
        if (shape.type === "line" || shape.type === "arrow") {
            return {
                ...shape,
                id,
                x1: shape.x1 + offset,
                y1: shape.y1 + offset,
                x2: shape.x2 + offset,
                y2: shape.y2 + offset,
            };
        }
        const position = { id, x: shape.x + offset, y: shape.y + offset };
        // Pencil points are local offsets. Move the origin only.
        if (shape.type === "pencil")
            return { ...shape, ...position, points: [...shape.points] };
        return { ...shape, ...position };
    });
}
