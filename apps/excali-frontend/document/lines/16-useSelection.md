# draw/hooks/useSelection.ts

[Study index](../README.md) · [Previous](15-EditControls.md) · [Next](17-useShapeTransform.md) · [Open source](../../draw/hooks/useSelection.ts)

### Lines 1–5

Import Konva for types only. Bounds math is shared with draft creation.

~~~text
  1 | import { useCallback, useRef, useState } from "react";
  2 | import type Konva from "konva";
  3 | import type { Point } from "../types";
  4 | import { containsBox, normalizeBox, type Bounds } from "../utils/geometry";
  5 |
~~~

### Lines 6–10

IDs and rectangle are visible state. The starting world point is only needed by event handlers, so it lives in a ref.

~~~text
  6 | export function useSelection() {
  7 |     const [ids, setIds] = useState<string[]>([]);
  8 |     const [marquee, setMarquee] = useState<Bounds | null>(null);
  9 |     const origin = useRef<Point | null>(null);
 10 |
~~~

### Lines 11–20

Cancel removes the rectangle and its starting point. Clear additionally deselects everything.

~~~text
 11 |     const cancelMarquee = useCallback(() => {
 12 |         origin.current = null;
 13 |         setMarquee(null);
 14 |     }, []);
 15 |
 16 |     const clear = useCallback(() => {
 17 |         cancelMarquee();
 18 |         setIds([]);
 19 |     }, [cancelMarquee]);
 20 |
~~~

### Lines 21–29

Normal selection replaces the list. Shift removes an existing ID or appends a new one without duplicates.

~~~text
 21 |     const select = useCallback((id: string, shift = false) => {
 22 |         setIds((current) => {
 23 |             if (!shift) return [id];
 24 |             return current.includes(id)
 25 |                 ? current.filter((other) => other !== id)
 26 |                 : [...current, id];
 27 |         });
 28 |     }, []);
 29 |
~~~

### Lines 30–34

Start on empty space clears old selection before remembering the anchor.

~~~text
 30 |     function start(point: Point) {
 31 |         clear();
 32 |         origin.current = point;
 33 |     }
 34 |
~~~

### Lines 35–44

Normalize the box. Its world diagonal times scale is the distance in screen pixels. Below four pixels the rectangle stays hidden.

~~~text
 35 |     function update(point: Point, scale: number) {
 36 |         if (!origin.current) return null;
 37 |         const box = normalizeBox(origin.current, point);
 38 |         // Keep the click threshold at four screen pixels at any zoom.
 39 |         const visible =
 40 |             Math.hypot(box.width, box.height) * scale >= 4 ? box : null;
 41 |         setMarquee(visible);
 42 |         return visible;
 43 |     }
 44 |
~~~

### Lines 45–50

Recompute the box at release so a missed move event cannot leave stale bounds.

~~~text
 45 |     function finish(
 46 |         point: Point,
 47 |         scale: number,
 48 |         nodes: Map<string, Konva.Node>
 49 |     ) {
 50 |         const box = update(point, scale);
~~~

### Lines 51–60

Visit registered nodes only. A client rectangle relative to the Stage removes the camera transform while retaining rendered bounds.

~~~text
 51 |         if (box) {
 52 |             const inside: string[] = [];
 53 |             nodes.forEach((node, id) => {
 54 |                 const stage = node.getStage();
 55 |                 // Removing the Stage transform puts stroked node bounds in world units.
 56 |                 if (
 57 |                     stage &&
 58 |                     containsBox(box, node.getClientRect({ relativeTo: stage }))
 59 |                 )
 60 |                     inside.push(id);
~~~

### Lines 61–79

Store matching IDs and remove the transient rectangle. Returning the hook type avoids copying the interface.

~~~text
 61 |             });
 62 |             setIds(inside);
 63 |         }
 64 |         cancelMarquee();
 65 |     }
 66 |     return {
 67 |         ids,
 68 |         setIds,
 69 |         select,
 70 |         clear,
 71 |         marquee,
 72 |         start,
 73 |         update,
 74 |         finish,
 75 |         cancelMarquee,
 76 |     };
 77 | }
 78 |
 79 | export type Selection = ReturnType<typeof useSelection>;
~~~

[Study index](../README.md) · [Previous](15-EditControls.md) · [Next](17-useShapeTransform.md)
