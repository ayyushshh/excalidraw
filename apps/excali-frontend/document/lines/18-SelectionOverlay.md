# draw/components/SelectionOverlay.tsx

[Study index](../README.md) · [Previous](17-useShapeTransform.md) · [Next](19-useEraser.md) · [Open source](../../draw/components/SelectionOverlay.tsx)

### Lines 1–10

The overlay imports only temporary drawing primitives and the shared endpoint calculation.

~~~text
  1 | import { Circle, Rect } from "react-konva";
  2 | import type Konva from "konva";
  3 | import type { SegmentShape, SetShapes } from "../types";
  4 | import {
  5 |     arrowMiddle,
  6 |     bendArrow,
  7 |     moveEndpoint,
  8 |     type Bounds,
  9 | } from "../utils/geometry";
 10 |
~~~

### Lines 11–21

The normalized box supplies position and dimensions. A non-listening rectangle leaves hit testing to real shapes.

~~~text
 11 | export function SelectionMarquee({
 12 |     box,
 13 |     scale,
 14 | }: {
 15 |     box: Bounds;
 16 |     scale: number;
 17 | }) {
 18 |     return (
 19 |         <Rect
 20 |             {...box}
 21 |             listening={false}
~~~

### Lines 22–28

Divide border thickness by scale to keep a consistent screen appearance.

~~~text
 22 |             stroke="#818cf8"
 23 |             strokeWidth={1 / scale}
 24 |             fill="rgba(114,124,246,0.15)"
 25 |         />
 26 |     );
 27 | }
 28 |
~~~

### Lines 29–33

Change the cursor on the canvas container, guarding against detached nodes.

~~~text
 29 | function cursor(node: Konva.Node, value: string) {
 30 |     const stage = node.getStage();
 31 |     if (stage) stage.container().style.cursor = value;
 32 | }
 33 |
~~~

### Lines 34–42

EndpointHandles accepts only a line or arrow, a zoom factor and the existing shape updater.

~~~text
 34 | export function EndpointHandles({
 35 |     shape,
 36 |     scale,
 37 |     setShapes,
 38 | }: {
 39 |     shape: SegmentShape;
 40 |     scale: number;
 41 |     setShapes: SetShapes;
 42 | }) {
~~~

### Lines 43–46

Only arrows receive a middle handle. Painting endpoints last gives them priority when the screen targets overlap.

~~~text
 43 |     type Handle = "start" | "middle" | "end";
 44 |     const handles: Handle[] =
 45 |         shape.type === "arrow" ? ["middle", "start", "end"] : ["start", "end"];
 46 |
~~~

### Lines 47–54

position returns the relevant world coordinate. arrowMiddle reconstructs the visible handle from the local bend.

~~~text
 47 |     function position(end: Handle) {
 48 |         if (end === "middle" && shape.type === "arrow")
 49 |             return arrowMiddle(shape);
 50 |         return end === "start"
 51 |             ? { x: shape.x1, y: shape.y1 }
 52 |             : { x: shape.x2, y: shape.y2 };
 53 |     }
 54 |
~~~

### Lines 55–62

The Konva handle position is already in world units. Use bendArrow for the center and moveEndpoint for either end.

~~~text
 55 |     function move(end: Handle, node: Konva.Node) {
 56 |         // Handle positions are already local to the Layer, just like the shape.
 57 |         const next =
 58 |             end === "middle"
 59 |                 ? shape.type === "arrow"
 60 |                     ? bendArrow(shape, node.position(), scale)
 61 |                     : shape
 62 |                 : moveEndpoint(shape, end, node.position());
~~~

### Lines 63–68

Move the live circle back to its accepted position when the bend snaps straight or a proposed endpoint is invalid.

~~~text
 63 |         if (end === "middle" && next.type === "arrow")
 64 |             node.position(arrowMiddle(next));
 65 |         if (next === shape) {
 66 |             node.position(position(end));
 67 |             return;
 68 |         }
~~~

### Lines 69–73

Replace one shape by ID. Consecutive handle moves share a history gesture and reschedule the same pending save.

~~~text
 69 |         setShapes((current) =>
 70 |             current.map((item) => (item.id === shape.id ? next : item))
 71 |         );
 72 |     }
 73 |
~~~

### Lines 74–87

Render the middle circle in lavender. Divide dimensions by viewport scale to keep screen targets usable.

~~~text
 74 |     return (
 75 |         <>
 76 |             {handles.map((end) => (
 77 |                 <Circle
 78 |                     key={end}
 79 |                     {...position(end)}
 80 |                     fill={end === "middle" ? "#c7d2fe" : "white"}
 81 |                     stroke="#6356d6"
 82 |                     radius={5 / scale}
 83 |                     strokeWidth={2 / scale}
 84 |                     hitStrokeWidth={10 / scale}
 85 |                     draggable
 86 |                     onMouseEnter={(event) => cursor(event.target, "grab")}
 87 |                     onMouseLeave={(event) => cursor(event.target, "")}
~~~

### Lines 88–98

Cursor changes communicate dragging. The final event sends one last position through the same helper.

~~~text
 88 |                     onDragStart={(event) => cursor(event.target, "grabbing")}
 89 |                     onDragMove={(event) => move(end, event.target)}
 90 |                     onDragEnd={(event) => {
 91 |                         cursor(event.target, "");
 92 |                         move(end, event.target);
 93 |                     }}
 94 |                 />
 95 |             ))}
 96 |         </>
 97 |     );
 98 | }
~~~

[Study index](../README.md) · [Previous](17-useShapeTransform.md) · [Next](19-useEraser.md)
