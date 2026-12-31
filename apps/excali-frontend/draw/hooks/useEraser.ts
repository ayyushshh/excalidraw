import { useRef, useCallback, type RefObject } from "react";
import {
    screenToWorld,
    worldToScreen,
    type Viewport,
} from "../utils/coordinates";
import type Konva from "konva";
import type { Shape, Point, SetShapes, SetSelection } from "../types";

export function useEraser(
    stageRef: RefObject<Konva.Stage | null>,
    nodeRefs: RefObject<Map<string, Konva.Node>>,
    shapes: Shape[],
    setShapes: SetShapes,
    setSelectedId: SetSelection,
    viewport: Viewport
) {
    const lastErasePointRef = useRef<Point | null>(null);
    const eraseSegment = useCallback(
        (startWorld: Point, endWorld: Point) => {
            const start = worldToScreen(startWorld, viewport);
            const end = worldToScreen(endWorld, viewport);
            const tolerance = 6 / viewport.scale;
            const stage = stageRef.current;
            if (!stage) return;

            const distance = Math.hypot(end.x - start.x, end.y - start.y);
            // Sample more closely than the 16px hit stroke, even on fast swipes.
            const steps = Math.max(1, Math.ceil(distance / 4));
            const hitIds = new Set<string>();

            for (let step = 0; step <= steps; step++) {
                const progress = step / steps;
                const point = {
                    x: start.x + (end.x - start.x) * progress,
                    y: start.y + (end.y - start.y) * progress,
                };

                stage.getAllIntersections(point).forEach((node) => {
                    const id = node.id();
                    if (nodeRefs.current.has(id)) hitIds.add(id);
                });

                // Konva intersections and getClientRect use screen pixels. Ellipse math uses world units.
                const world = screenToWorld(point, viewport);
                shapes.forEach((shape) => {
                    if (hitIds.has(shape.id)) return;
                    const node = nodeRefs.current.get(shape.id);
                    if (!node) return;

                    if (shape.type === "circle") {
                        const radiusX = shape.width / 2 + tolerance;
                        const radiusY = shape.height / 2 + tolerance;
                        const offsetX = world.x - shape.x;
                        const offsetY = world.y - shape.y;

                        if (
                            radiusX > 0 &&
                            radiusY > 0 &&
                            (offsetX * offsetX) / (radiusX * radiusX) +
                                (offsetY * offsetY) / (radiusY * radiusY) <=
                                1
                        ) {
                            hitIds.add(shape.id);
                        }
                        return;
                    }

                    if (
                        shape.type === "rect" ||
                        shape.type === "diamond" ||
                        shape.type === "text" ||
                        shape.type === "image"
                    ) {
                        const bounds = node.getClientRect();

                        if (
                            point.x >= bounds.x - 6 &&
                            point.x <= bounds.x + bounds.width + 6 &&
                            point.y >= bounds.y - 6 &&
                            point.y <= bounds.y + bounds.height + 6
                        ) {
                            hitIds.add(shape.id);
                        }
                    }
                });
            }

            if (hitIds.size > 0) {
                setShapes((current) =>
                    current.filter((shape) => !hitIds.has(shape.id))
                );
                setSelectedId((current) =>
                    current && hitIds.has(current) ? null : current
                );
            }
        },
        [viewport, stageRef, nodeRefs, setSelectedId, setShapes, shapes]
    );

    // Wait for a move or release on touch: a second finger may start a pinch.
    function start(point: Point, touch: boolean) {
        lastErasePointRef.current = point;
        if (!touch) eraseSegment(point, point);
    }

    function move(point: Point) {
        const previous = lastErasePointRef.current;
        if (!previous) return;
        eraseSegment(previous, point);
        lastErasePointRef.current = point;
    }
    const cancel = useCallback(() => {
        lastErasePointRef.current = null;
    }, []);

    function finish(point: Point) {
        move(point);
        cancel();
    }
    return { start, move, finish, cancel };
}
