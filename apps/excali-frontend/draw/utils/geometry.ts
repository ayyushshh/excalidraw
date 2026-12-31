import type { Shape, Tool, Point, Style } from "../types";

function normalizeBox(start: Point, end: Point) {
    return {
        x: Math.min(start.x, end.x),
        y: Math.min(start.y, end.y),
        width: Math.abs(end.x - start.x),
        height: Math.abs(end.y - start.y),
    };
}

export function createDraft(
    tool: Tool,
    id: string,
    start: Point,
    end: Point,
    constrainCircle: boolean,
    style: Style
): Shape | null {
    const box = normalizeBox(start, end);

    if (tool === "Rectangle") {
        return {
            id,
            type: "rect",
            ...box,
            color: style.color,
        };
    }

    if (tool === "Diamond") {
        return {
            id,
            type: "diamond",
            ...box,
            color: style.color,
        };
    }

    if (tool === "Circle") {
        let width = box.width;
        let height = box.height;

        if (constrainCircle) {
            const size = Math.max(width, height);
            width = size;
            height = size;
        }

        const directionX = Math.sign(end.x - start.x) || 1;
        const directionY = Math.sign(end.y - start.y) || 1;
        const circleBox = normalizeBox(start, {
            x: start.x + directionX * width,
            y: start.y + directionY * height,
        });

        return {
            id,
            type: "circle",
            x: circleBox.x + circleBox.width / 2,
            y: circleBox.y + circleBox.height / 2,
            width: circleBox.width,
            height: circleBox.height,
            color: style.color,
        };
    }

    if (tool === "Line" || tool === "Arrow") {
        return {
            id,
            type: tool === "Line" ? "line" : "arrow",
            x1: start.x,
            y1: start.y,
            x2: end.x,
            y2: end.y,
            strokeWidth: style.strokeWidth,
            color: style.color,
        };
    }

    return null;
}

export function isDrawableShape(shape: Shape) {
    if (shape.type === "pencil") {
        return shape.points.length >= 4;
    }

    if (shape.type === "line" || shape.type === "arrow") {
        return Math.hypot(shape.x2 - shape.x1, shape.y2 - shape.y1) >= 3;
    }

    if (
        shape.type === "rect" ||
        shape.type === "circle" ||
        shape.type === "diamond"
    ) {
        return shape.width >= 3 || shape.height >= 3;
    }

    return true;
}
