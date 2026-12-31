# draw/hooks/useDrawing.ts

[Study index](../README.md) · [Previous](06-DrawingCanvas.md) · [Next](08-geometry.md) · [Open source](../../draw/hooks/useDrawing.ts)

### Lines 1–11

Import the shared style projection and geometry helpers. This hook can build plain objects without Konva nodes.

~~~text
  1 | import { applyStyle } from "../utils/shapeStyles";
  2 | import { useState, useRef, useCallback, useEffect } from "react";
  3 | import {
  4 |     createShapeId,
  5 |     type Shape,
  6 |     type Point,
  7 |     type Tool,
  8 |     type Style,
  9 | } from "../types";
 10 | import { createDraft, isDrawableShape } from "../utils/geometry";
 11 |
~~~

### Lines 12–18

DrawingState lives for one press. The ID, origin and style stay fixed while the pencil buffer grows.

~~~text
 12 | type DrawingState = {
 13 |     id: string;
 14 |     start: Point;
 15 |     pencilPoints: number[];
 16 |     style: Style;
 17 | };
 18 |
~~~

### Lines 19–23

DraftState tags the preview with its owner session to prevent an old stroke appearing under a new tool.

~~~text
 19 | type DraftState = {
 20 |     toolSession: number;
 21 |     shape: Shape;
 22 | };
 23 |
~~~

### Lines 24–31

updateDraft receives the active tool and latest world point. The boolean controls circle constraints.

~~~text
 24 | function updateDraft(
 25 |     tool: Tool,
 26 |     drawing: DrawingState,
 27 |     end: Point,
 28 |     constrainCircle: boolean
 29 | ): Shape | null {
 30 |     const { id, start, pencilPoints, style } = drawing;
 31 |
~~~

### Lines 32–39

Subtract the origin to get local offsets. Ignore a repeated release coordinate before pushing two numbers.

~~~text
 32 |     if (tool === "Pencil") {
 33 |         const dx = end.x - start.x;
 34 |         const dy = end.y - start.y;
 35 |         // Mouse up can repeat the last move. Keep only distinct neighbors.
 36 |         if (pencilPoints.at(-2) !== dx || pencilPoints.at(-1) !== dy) {
 37 |             pencilPoints.push(dx, dy);
 38 |         }
 39 |
~~~

### Lines 40–53

Spread the origin into x and y. Copy the point buffer into a new array. An earlier frame cannot be mutated by the next sample.

~~~text
 40 |         return applyStyle(
 41 |             {
 42 |                 id,
 43 |                 type: "pencil",
 44 |                 ...start,
 45 |                 // Only the ref is mutable. React gets a snapshot for each frame.
 46 |                 points: [...pencilPoints],
 47 |                 strokeWidth: style.strokeWidth,
 48 |                 color: style.color,
 49 |             },
 50 |             style
 51 |         );
 52 |     }
 53 |
~~~

### Lines 54–57

Other tools use createDraft for geometry and applyStyle for supported properties.

~~~text
 54 |     const shape = createDraft(tool, id, start, end, constrainCircle, style);
 55 |     return shape ? applyStyle(shape, style) : null;
 56 | }
 57 |
~~~

### Lines 58–66

The hook accepts the page callback. Mutable input stays in a ref, while draft state triggers a repaint.

~~~text
 58 | export function useDrawing(
 59 |     tool: Tool,
 60 |     toolSession: number,
 61 |     onComplete: (shape: Shape) => void,
 62 |     style: Style
 63 | ) {
 64 |     const drawingRef = useRef<DrawingState | null>(null);
 65 |     const [draft, setDraft] = useState<DraftState | null>(null);
 66 |
~~~

### Lines 67–72

cancel clears both. Returning cancel from the effect registers it as cleanup on a new tool or session.

~~~text
 67 |     const cancel = useCallback(() => {
 68 |         drawingRef.current = null;
 69 |         setDraft(null);
 70 |     }, []);
 71 |     // Discard the old session even when the user selects the same tool again.
 72 |     useEffect(() => cancel, [tool, toolSession, cancel]);
~~~

### Lines 73–85

startAt creates an ID and captures the starting point and style. Sampling the start produces local (0,0) for Pencil.

~~~text
 73 |     function startAt(point: Point, constrainCircle: boolean) {
 74 |         const drawing: DrawingState = {
 75 |             id: createShapeId(),
 76 |             start: point,
 77 |             pencilPoints: [],
 78 |             style,
 79 |         };
 80 |         drawingRef.current = drawing;
 81 |         // The first pencil sample is always (0, 0) relative to the start.
 82 |         const shape = updateDraft(tool, drawing, point, constrainCircle);
 83 |         if (shape) setDraft({ toolSession, shape });
 84 |     }
 85 |
~~~

### Lines 86–93

updateAt ignores idle hover. During a drag it replaces the temporary preview.

~~~text
 86 |     function updateAt(point: Point, constrainCircle: boolean) {
 87 |         const drawing = drawingRef.current;
 88 |         if (!drawing) return;
 89 |
 90 |         const shape = updateDraft(tool, drawing, point, constrainCircle);
 91 |         if (shape) setDraft({ toolSession, shape });
 92 |     }
 93 |
~~~

### Lines 94–102

finishAt samples the final position even if the last move event was skipped. Only valid geometry goes through onComplete.

~~~text
 94 |     function finishAt(point: Point, constrainCircle: boolean) {
 95 |         const drawing = drawingRef.current;
 96 |         if (!drawing) return;
 97 |
 98 |         const shape = updateDraft(tool, drawing, point, constrainCircle);
 99 |
100 |         if (shape && isDrawableShape(shape)) {
101 |             onComplete(shape);
102 |         }
~~~

### Lines 103–112

Always release temporary state. Consumers only see a draft belonging to the current session.

~~~text
103 |         cancel();
104 |     }
105 |     return {
106 |         startAt,
107 |         updateAt,
108 |         finishAt,
109 |         cancel,
110 |         draft: draft?.toolSession === toolSession ? draft.shape : null,
111 |     };
112 | }
~~~

[Study index](../README.md) · [Previous](06-DrawingCanvas.md) · [Next](08-geometry.md)
