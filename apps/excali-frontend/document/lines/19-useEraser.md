# draw/hooks/useEraser.ts

[Study index](../README.md) · [Previous](18-SelectionOverlay.md) · [Next](20-coordinates.md) · [Open source](../../draw/hooks/useEraser.ts)

### Lines 1–17

Use the same world conversion helpers as drawing. The Stage and registry refs connect hit testing to saved IDs.

~~~text
  1 | import { useRef, useCallback, type RefObject } from "react";
  2 | import {
  3 |     screenToWorld,
  4 |     worldToScreen,
  5 |     type Viewport,
  6 | } from "../utils/coordinates";
  7 | import type Konva from "konva";
  8 | import type { Shape, Point, SetShapes, SetSelection } from "../types";
  9 |
 10 | export function useEraser(
 11 |     stageRef: RefObject<Konva.Stage | null>,
 12 |     nodeRefs: RefObject<Map<string, Konva.Node>>,
 13 |     shapes: Shape[],
 14 |     setShapes: SetShapes,
 15 |     setSelectedIds: SetSelection,
 16 |     viewport: Viewport
 17 | ) {
~~~

### Lines 18–20

Track the previous sample so fast motion can be tested along the entire path.

~~~text
 18 |     const lastErasePointRef = useRef<Point | null>(null);
 19 |     const eraseSegment = useCallback(
 20 |         (startWorld: Point, endWorld: Point) => {
~~~

### Lines 21–27

Project the two endpoints to screen space. Divide the six-pixel tolerance by scale for world comparisons.

~~~text
 21 |             const start = worldToScreen(startWorld, viewport);
 22 |             const end = worldToScreen(endWorld, viewport);
 23 |             const tolerance = 6 / viewport.scale;
 24 |             const stage = stageRef.current;
 25 |             if (!stage) return;
 26 |
 27 |             const distance = Math.hypot(end.x - start.x, end.y - start.y);
~~~

### Lines 28–32

Split the distance into intervals of at most four screen pixels. A Set deduplicates hits.

~~~text
 28 |             // Sample more closely than the 16px hit stroke, even on fast swipes.
 29 |             const steps = Math.max(1, Math.ceil(distance / 4));
 30 |             const hitIds = new Set<string>();
 31 |
 32 |             for (let step = 0; step <= steps; step++) {
~~~

### Lines 33–43

Interpolate between endpoints and query Konva. Restrict results to the registered nodes so temporary controls survive.

~~~text
 33 |                 const progress = step / steps;
 34 |                 const point = {
 35 |                     x: start.x + (end.x - start.x) * progress,
 36 |                     y: start.y + (end.y - start.y) * progress,
 37 |                 };
 38 |
 39 |                 stage.getAllIntersections(point).forEach((node) => {
 40 |                     const id = node.id();
 41 |                     if (nodeRefs.current.has(id)) hitIds.add(id);
 42 |                 });
 43 |
~~~

### Lines 44–50

Convert each sample back for the ellipse test. Previously hit IDs need no more work.

~~~text
 44 |                 // Konva intersections and getClientRect use screen pixels. Ellipse math uses world units.
 45 |                 const world = screenToWorld(point, viewport);
 46 |                 shapes.forEach((shape) => {
 47 |                     if (hitIds.has(shape.id)) return;
 48 |                     const node = nodeRefs.current.get(shape.id);
 49 |                     if (!node) return;
 50 |
~~~

### Lines 51–68

Normalize the horizontal and vertical offsets by the expanded radii. A sum of squares at most one is inside the ellipse.

~~~text
 51 |                     if (shape.type === "circle") {
 52 |                         const radiusX = shape.width / 2 + tolerance;
 53 |                         const radiusY = shape.height / 2 + tolerance;
 54 |                         const offsetX = world.x - shape.x;
 55 |                         const offsetY = world.y - shape.y;
 56 |
 57 |                         if (
 58 |                             radiusX > 0 &&
 59 |                             radiusY > 0 &&
 60 |                             (offsetX * offsetX) / (radiusX * radiusX) +
 61 |                                 (offsetY * offsetY) / (radiusY * radiusY) <=
 62 |                                 1
 63 |                         ) {
 64 |                             hitIds.add(shape.id);
 65 |                         }
 66 |                         return;
 67 |                     }
 68 |
~~~

### Lines 69–88

Rectangular bounds provide generous targets for closed shapes, labels and images.

~~~text
 69 |                     if (
 70 |                         shape.type === "rect" ||
 71 |                         shape.type === "diamond" ||
 72 |                         shape.type === "text" ||
 73 |                         shape.type === "image"
 74 |                     ) {
 75 |                         const bounds = node.getClientRect();
 76 |
 77 |                         if (
 78 |                             point.x >= bounds.x - 6 &&
 79 |                             point.x <= bounds.x + bounds.width + 6 &&
 80 |                             point.y >= bounds.y - 6 &&
 81 |                             point.y <= bounds.y + bounds.height + 6
 82 |                         ) {
 83 |                             hitIds.add(shape.id);
 84 |                         }
 85 |                     }
 86 |                 });
 87 |             }
 88 |
~~~

### Lines 89–100

Filter hit objects out of the drawing and the selection. Repeated hits within a swipe share a history gesture.

~~~text
 89 |             if (hitIds.size > 0) {
 90 |                 setShapes((current) =>
 91 |                     current.filter((shape) => !hitIds.has(shape.id))
 92 |                 );
 93 |                 setSelectedIds((current) =>
 94 |                     current.filter((id) => !hitIds.has(id))
 95 |                 );
 96 |             }
 97 |         },
 98 |         [viewport, stageRef, nodeRefs, setSelectedIds, setShapes, shapes]
 99 |     );
100 |
~~~

### Lines 101–106

Delay touch erasing to give a second finger the chance to begin a pinch.

~~~text
101 |     // Wait for a move or release on touch: a second finger may start a pinch.
102 |     function start(point: Point, touch: boolean) {
103 |         lastErasePointRef.current = point;
104 |         if (!touch) eraseSegment(point, point);
105 |     }
106 |
~~~

### Lines 107–112

Each move tests the segment from the previous point and then remembers the current one.

~~~text
107 |     function move(point: Point) {
108 |         const previous = lastErasePointRef.current;
109 |         if (!previous) return;
110 |         eraseSegment(previous, point);
111 |         lastErasePointRef.current = point;
112 |     }
~~~

### Lines 113–122

Cancel drops the previous sample. Finish checks the last segment before resetting.

~~~text
113 |     const cancel = useCallback(() => {
114 |         lastErasePointRef.current = null;
115 |     }, []);
116 |
117 |     function finish(point: Point) {
118 |         move(point);
119 |         cancel();
120 |     }
121 |     return { start, move, finish, cancel };
122 | }
~~~

[Study index](../README.md) · [Previous](18-SelectionOverlay.md) · [Next](20-coordinates.md)
