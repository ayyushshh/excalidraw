import { useCallback, useRef, useState } from "react";
import type Konva from "konva";
import type { Point } from "../types";
import { containsBox, normalizeBox, type Bounds } from "../utils/geometry";

export function useSelection() {
    const [ids, setIds] = useState<string[]>([]);
    const [marquee, setMarquee] = useState<Bounds | null>(null);
    const origin = useRef<Point | null>(null);

    const cancelMarquee = useCallback(() => {
        origin.current = null;
        setMarquee(null);
    }, []);

    const clear = useCallback(() => {
        cancelMarquee();
        setIds([]);
    }, [cancelMarquee]);

    const select = useCallback((id: string, shift = false) => {
        setIds((current) => {
            if (!shift) return [id];
            return current.includes(id)
                ? current.filter((other) => other !== id)
                : [...current, id];
        });
    }, []);

    function start(point: Point) {
        clear();
        origin.current = point;
    }

    function update(point: Point, scale: number) {
        if (!origin.current) return null;
        const box = normalizeBox(origin.current, point);
        // Keep the click threshold at four screen pixels at any zoom.
        const visible =
            Math.hypot(box.width, box.height) * scale >= 4 ? box : null;
        setMarquee(visible);
        return visible;
    }

    function finish(
        point: Point,
        scale: number,
        nodes: Map<string, Konva.Node>
    ) {
        const box = update(point, scale);
        if (box) {
            const inside: string[] = [];
            nodes.forEach((node, id) => {
                const stage = node.getStage();
                // Removing the Stage transform puts stroked node bounds in world units.
                if (
                    stage &&
                    containsBox(box, node.getClientRect({ relativeTo: stage }))
                )
                    inside.push(id);
            });
            setIds(inside);
        }
        cancelMarquee();
    }
    return {
        ids,
        setIds,
        select,
        clear,
        marquee,
        start,
        update,
        finish,
        cancelMarquee,
    };
}

export type Selection = ReturnType<typeof useSelection>;
