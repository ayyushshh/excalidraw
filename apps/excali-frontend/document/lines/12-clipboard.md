# draw/utils/clipboard.ts

[Study index](../README.md) · [Previous](11-useHistory.md) · [Next](13-useCanvasActions.md) · [Open source](../../draw/utils/clipboard.ts)

### Lines 1–2

The utility needs the Shape type only. No browser access is needed for tests.

~~~text
  1 | import type { Shape } from "../types";
  2 |
~~~

### Lines 3–4

selectedShapes takes saved objects plus IDs. A marquee and Shift-click both produce this input.

~~~text
  3 | // Filter the drawing in layer order, even when the user Shift-clicks in reverse.
  4 | export function selectedShapes(shapes: Shape[], ids: string[]) {
~~~

### Line 5

Convert the chosen IDs into a lookup Set once.

~~~text
  5 |     const selected = new Set(ids);
~~~

### Lines 6–8

Iterate through the scene in its original order. If B sits above A and you select B first, the result still draws B above A.

~~~text
  6 |     return shapes.filter((shape) => selected.has(shape.id));
  7 | }
  8 |
~~~

### Lines 9–13

cloneShapes accepts an array, one shared world offset and an ID factory. Tests can supply predictable IDs.

~~~text
  9 | export function cloneShapes(
 10 |     source: Shape[],
 11 |     offset: number,
 12 |     createId: () => string
 13 | ): Shape[] {
~~~

### Line 14

Map creates a new array and returns one full shape per input.

~~~text
 14 |     return source.map((shape): Shape => {
~~~

### Line 15

Generate a unique identity for each member, including visually identical objects.

~~~text
 15 |         const id = createId();
~~~

### Line 16

Line and arrow store two absolute endpoints. Narrowing type here gives access to all four coordinates.

~~~text
 16 |         if (shape.type === "line" || shape.type === "arrow") {
~~~

### Lines 17–19

Spread the old shape first to preserve appearance. The next ID overrides the original.

~~~text
 17 |             return {
 18 |                 ...shape,
 19 |                 id,
~~~

### Lines 20–25

Add the same amount to both ends on both axes. Subtracting the translated endpoints gives the original direction and length.

~~~text
 20 |                 x1: shape.x1 + offset,
 21 |                 y1: shape.y1 + offset,
 22 |                 x2: shape.x2 + offset,
 23 |                 y2: shape.y2 + offset,
 24 |             };
 25 |         }
~~~

### Line 26

Every remaining shape has one world origin. Its meaning may be an ellipse center, text anchor or corner.

~~~text
 26 |         const position = { id, x: shape.x + offset, y: shape.y + offset };
~~~

### Lines 27–29

A pencil path is relative. Copy the buffer so the two arrays are independent. Adding the offset to each sample would move it twice.

~~~text
 27 |         // Pencil points are local offsets. Move the origin only.
 28 |         if (shape.type === "pencil")
 29 |             return { ...shape, ...position, points: [...shape.points] };
~~~

### Lines 30–32

Spread the new position last. Width, height, source image and text settings survive unchanged.

~~~text
 30 |         return { ...shape, ...position };
 31 |     });
 32 | }
~~~

[Study index](../README.md) · [Previous](11-useHistory.md) · [Next](13-useCanvasActions.md)
