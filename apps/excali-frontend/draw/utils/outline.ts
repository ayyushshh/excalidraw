import type Konva from "konva";
import type { Point, Shape, Style } from "../types";

type Scene = (context: Konva.Context, node: Konva.Shape) => void;

// Local coordinates and a stable seed keep the ink fixed while moving the Stage.
function noiseFor(id: string) {
    let seed = 17;
    for (const letter of id) seed = Math.imul(seed, 31) + letter.charCodeAt(0);
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 2147483648 - 1;
    };
}

function toward(from: Point, to: Point, distance: number) {
    const dx = to.x - from.x,
        dy = to.y - from.y;
    const ratio = Math.min(0.25, distance / (Math.hypot(dx, dy) || 1));
    return { x: from.x + dx * ratio, y: from.y + dy * ratio };
}

function midpoint(a: Point, b: Point) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// Add smooth bends between fixed endpoints. Limit the sample count on long edges.
function bend(a: Point, b: Point, amount: number, noise: () => number) {
    const dx = b.x - a.x,
        dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const count = amount
        ? Math.min(80, Math.max(2, Math.ceil(length / 42)))
        : 1;
    const points: Point[] = [];
    for (let i = 1; i < count; i++) {
        const shift =
            (noise() * Math.min(amount, length * 0.1)) / (length || 1);
        points.push({
            x: a.x + (dx * i) / count - dy * shift,
            y: a.y + (dy * i) / count + dx * shift,
        });
    }
    return points;
}

function trace(ctx: Konva.Context, points: Point[], end: Point) {
    points.forEach((p, i) => {
        const next = points[i + 1];
        const stop = next ? midpoint(p, next) : end;
        ctx.quadraticCurveTo(p.x, p.y, stop.x, stop.y);
    });
    if (!points.length) ctx.lineTo(end.x, end.y);
}

export function outline(
    shape: Shape,
    radius: number,
    roughness: Style["roughness"]
): Scene | undefined {
    // A curved arrow already has its full path in the Konva points array.
    if (shape.type === "arrow" && shape.bend) return;
    // Architect uses Konva's native shapes, except for our custom diamond.
    const amount = { architect: 0, artist: 2.8, cartoonist: 6 }[roughness];
    if (!amount && shape.type !== "diamond") return;
    const noise = noiseFor(shape.id);

    if (shape.type === "line" || shape.type === "arrow") {
        const start = { x: 0, y: 0 },
            end = { x: shape.x2 - shape.x1, y: shape.y2 - shape.y1 };
        const points = bend(start, end, amount, noise);
        return (ctx, node) => {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            trace(ctx, points, end);
            ctx.strokeShape(node);
            if (shape.type === "arrow") {
                ctx.save();
                ctx.translate(end.x, end.y);
                ctx.rotate(Math.atan2(end.y, end.x));
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-14, 6);
                ctx.lineTo(-14, -6);
                ctx.closePath();
                ctx.fillShape(node);
                ctx.restore();
            }
        };
    }
    if (shape.type === "circle") {
        const rx = shape.width / 2,
            ry = shape.height / 2;
        const wobble = Math.min(amount, rx * 0.15, ry * 0.15);
        const points = Array.from({ length: 32 }, (_, i) => {
            const angle = (i * Math.PI) / 16;
            const offset = wobble * noise();
            return {
                x: (rx + offset) * Math.cos(angle),
                y: (ry + offset) * Math.sin(angle),
            };
        });
        const start = midpoint(points[31], points[0]);
        return (ctx, node) => {
            ctx.beginPath();
            ctx.moveTo(start.x, start.y);
            trace(ctx, points, start);
            ctx.closePath();
            ctx.fillStrokeShape(node);
        };
    }
    if (shape.type !== "diamond" && shape.type !== "rect") return;
    const { width: w, height: h } = shape;
    const corners =
        shape.type === "diamond"
            ? [
                  { x: w / 2, y: 0 },
                  { x: w, y: h / 2 },
                  { x: w / 2, y: h },
                  { x: 0, y: h / 2 },
              ]
            : [
                  { x: 0, y: 0 },
                  { x: w, y: 0 },
                  { x: w, y: h },
                  { x: 0, y: h },
              ];

    // Reuse the diamond's corner insets for rounded rectangles too.
    const edges = corners.map((corner, i) => {
        const previous = corners[(i + 3) % 4];
        const from = toward(previous, corner, radius);
        const before = toward(corner, previous, radius);
        const after = toward(corner, corners[(i + 1) % 4], radius);
        return {
            corner,
            from,
            before,
            after,
            points: bend(from, before, amount, noise),
        };
    });
    return (ctx, node) => {
        ctx.beginPath();
        ctx.moveTo(edges[0].from.x, edges[0].from.y);
        for (const { corner, before, after, points } of edges) {
            trace(ctx, points, before);
            if (radius)
                ctx.quadraticCurveTo(corner.x, corner.y, after.x, after.y);
        }
        ctx.closePath();
        ctx.fillStrokeShape(node);
    };
}

// Sample a quadratic through the dragged midpoint. Konva uses the same points
// for the visible stroke, arrowhead direction, hit testing and selection bounds.
export function arrowPoints(
    shape: Extract<Shape, { type: "arrow" }>
): number[] {
    const dx = shape.x2 - shape.x1;
    const dy = shape.y2 - shape.y1;
    if (!shape.bend) return [0, 0, dx, dy];

    const { x, y } = shape.bend;
    const distance = Math.hypot(x, y);
    // An even count includes t = 0.5 exactly. More curvature needs more samples.
    const steps = Math.min(
        256,
        Math.max(32, 2 * Math.ceil(Math.sqrt(distance * 5)))
    );
    const roughness = { architect: 0, artist: 2.8, cartoonist: 6 }[
        shape.roughness ?? "architect"
    ];
    const noise = noiseFor(shape.id);
    const phase = noise() * Math.PI;
    const points: number[] = [];
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // The weight is zero at both ends and one at the handle.
        const weight = 4 * t * (1 - t);
        const wobble =
            roughness *
            Math.sin(phase + 10 * Math.PI * t) *
            weight *
            (1 - weight);
        points.push(dx * t + weight * x + wobble, dy * t + weight * y - wobble);
    }
    return points;
}
