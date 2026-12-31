import type { Shape, Tool, Point, Style, SegmentShape } from "../types";

export function normalizeBox(start: Point, end: Point) {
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

export type Bounds = ReturnType<typeof normalizeBox>;

// Partial overlap is not enough for desktop-style box selection.
export function containsBox(outer: Bounds, inner: Bounds) {
    return (
        inner.x >= outer.x &&
        inner.y >= outer.y &&
        inner.x + inner.width <= outer.x + outer.width &&
        inner.y + inner.height <= outer.y + outer.height
    );
}

export function moveEndpoint(
    shape: SegmentShape,
    end: "start" | "end",
    point: Point
) {
    const next =
        end === "start"
            ? { ...shape, x1: point.x, y1: point.y }
            : { ...shape, x2: point.x, y2: point.y };
    return isDrawableShape(next) ? next : shape;
}

export type NodeTransform = Point & { scaleX: number; scaleY: number };

export function transformShape(
    shape: Shape,
    { x, y, scaleX, scaleY }: NodeTransform
): Shape {
    if (shape.type === "line" || shape.type === "arrow") {
        return {
            ...shape,
            ...(shape.type === "arrow" && shape.bend
                ? {
                      bend: {
                          x: shape.bend.x * scaleX,
                          y: shape.bend.y * scaleY,
                      },
                  }
                : {}),
            x1: x,
            y1: y,
            x2: x + (shape.x2 - shape.x1) * scaleX,
            y2: y + (shape.y2 - shape.y1) * scaleY,
        };
    }
    if (scaleX === 1 && scaleY === 1) return { ...shape, x, y };
    if (shape.type === "pencil") {
        return {
            ...shape,
            x,
            y,
            points: shape.points.map(
                (value, i) => value * (i % 2 === 0 ? scaleX : scaleY)
            ),
        };
    }
    if (shape.type === "text") {
        return {
            ...shape,
            x,
            y,
            fontSize: Math.max(8, shape.fontSize * scaleY),
        };
    }
    return {
        ...shape,
        x,
        y,
        width: Math.max(4, shape.width * scaleX),
        height: Math.max(4, shape.height * scaleY),
    };
}

type ArrowShape = Extract<Shape, { type: "arrow" }>;

// Store the displacement from the chord midpoint, so dragging and copying need no extra translation.
export function arrowMiddle(shape: ArrowShape): Point {
    return {
        x: (shape.x1 + shape.x2) / 2 + (shape.bend?.x ?? 0),
        y: (shape.y1 + shape.y2) / 2 + (shape.bend?.y ?? 0),
    };
}

export function bendArrow(
    shape: ArrowShape,
    point: Point,
    scale: number
): ArrowShape {
    const x = point.x - (shape.x1 + shape.x2) / 2;
    const y = point.y - (shape.y1 + shape.y2) / 2;
    if (Math.hypot(x, y) * scale <= 4) {
        if (!shape.bend) return shape;
        const straight = { ...shape };
        delete straight.bend;
        return straight;
    }
    if (shape.bend?.x === x && shape.bend.y === y) return shape;
    return { ...shape, bend: { x, y } };
}
