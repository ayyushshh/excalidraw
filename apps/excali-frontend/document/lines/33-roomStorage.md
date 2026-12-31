# draw/utils/roomStorage.ts

[Study index](../README.md) · [Previous](32-canvas.md) · [Next](34-useRoomDrawing.md) · [Open source](../../draw/utils/roomStorage.ts)

### Lines 1–2

Import Shape for type checking. Storage access is passed in, so Node tests can use a Map.

~~~text
  1 | import type { Shape } from "../types";
  2 |
~~~

### Lines 3–6

Prefix the exact room ID with an app namespace and format version. A theme preference or another room cannot share this key.

~~~text
  3 | export function roomKey(roomId: string) {
  4 |     return "excali:drawing:v1:" + roomId;
  5 | }
  6 |
~~~

### Lines 7–10

Narrow an unknown value before reading properties. Arrays and null are invalid objects here.

~~~text
  7 | function record(value: unknown): value is Record<string, unknown> {
  8 |     return typeof value === "object" && value !== null && !Array.isArray(value);
  9 | }
 10 |
~~~

### Lines 11–16

Require both point coordinates to be finite numbers. This check also applies to bends.

~~~text
 11 | function point(value: unknown) {
 12 |     return (
 13 |         record(value) && Number.isFinite(value.x) && Number.isFinite(value.y)
 14 |     );
 15 | }
 16 |
~~~

### Lines 17–20

Constrain saved options to known string choices.

~~~text
 17 | function allowed(value: unknown, choices: string[]) {
 18 |     return typeof value === "string" && choices.includes(value);
 19 | }
 20 |
~~~

### Lines 21–29

Reject empty IDs and missing ink colors. An image may omit its color.

~~~text
 21 | // Storage can contain incomplete JSON or objects from an incompatible editor.
 22 | function validShape(value: unknown): value is Shape {
 23 |     if (!record(value) || typeof value.id !== "string" || !value.id)
 24 |         return false;
 25 |     if (
 26 |         (value.type !== "image" || value.color !== undefined) &&
 27 |         typeof value.color !== "string"
 28 |     )
 29 |         return false;
~~~

### Lines 30–47

Check optional numbers and appearance settings before passing them to style resolution.

~~~text
 30 |     if (value.opacity !== undefined && !Number.isFinite(value.opacity))
 31 |         return false;
 32 |     if (value.strokeWidth !== undefined && !Number.isFinite(value.strokeWidth))
 33 |         return false;
 34 |     if (
 35 |         value.roughness !== undefined &&
 36 |         !allowed(value.roughness, ["architect", "artist", "cartoonist"])
 37 |     )
 38 |         return false;
 39 |     if (
 40 |         value.strokeStyle !== undefined &&
 41 |         !allowed(value.strokeStyle, ["solid", "dashed", "dotted"])
 42 |     )
 43 |         return false;
 44 |     if (value.edge !== undefined && !allowed(value.edge, ["sharp", "rounded"]))
 45 |         return false;
 46 |     if (value.fill !== undefined && typeof value.fill !== "string")
 47 |         return false;
~~~

### Lines 48–56

Lines and arrows store two absolute endpoints. Only an arrow may also have a bend.

~~~text
 48 |     if (value.type === "arrow" || value.type === "line") {
 49 |         return (
 50 |             [value.x1, value.y1, value.x2, value.y2, value.strokeWidth].every(
 51 |                 Number.isFinite
 52 |             ) &&
 53 |             (value.bend === undefined ||
 54 |                 (value.type === "arrow" && point(value.bend)))
 55 |         );
 56 |     }
~~~

### Lines 57–69

All other shapes need one position. Require box dimensions and embedded local image data for images.

~~~text
 57 |     if (!point(value)) return false;
 58 |     switch (value.type) {
 59 |         case "rect":
 60 |         case "diamond":
 61 |         case "circle":
 62 |         case "image":
 63 |             return (
 64 |                 Number.isFinite(value.width) &&
 65 |                 Number.isFinite(value.height) &&
 66 |                 (value.type !== "image" ||
 67 |                     (typeof value.src === "string" &&
 68 |                         value.src.startsWith("data:image/")))
 69 |             );
~~~

### Lines 70–77

A pencil needs at least two complete pairs of finite coordinates.

~~~text
 70 |         case "pencil":
 71 |             return (
 72 |                 Number.isFinite(value.strokeWidth) &&
 73 |                 Array.isArray(value.points) &&
 74 |                 value.points.length >= 4 &&
 75 |                 value.points.length % 2 === 0 &&
 76 |                 value.points.every(Number.isFinite)
 77 |             );
~~~

### Lines 78–87

Labels need text, size and weight. Validate optional alignment and font choices.

~~~text
 78 |         case "text":
 79 |             return (
 80 |                 typeof value.text === "string" &&
 81 |                 Number.isFinite(value.fontSize) &&
 82 |                 allowed(value.fontWeight, ["normal", "bold", "extra-bold"]) &&
 83 |                 (value.align === undefined ||
 84 |                     allowed(value.align, ["left", "center", "right"])) &&
 85 |                 (value.fontFamily === undefined ||
 86 |                     allowed(value.fontFamily, ["handwritten", "sans", "mono"]))
 87 |             );
~~~

### Lines 88–92

Reject unknown kinds to avoid accidentally saving a partial scene.

~~~text
 88 |         default:
 89 |             return false;
 90 |     }
 91 | }
 92 |
~~~

### Lines 93–99

Read the room key. An absent value means a fresh room. Parse existing JSON as unknown.

~~~text
 93 | export function readRoom(
 94 |     storage: Pick<Storage, "getItem">,
 95 |     roomId: string
 96 | ): Shape[] {
 97 |     const raw = storage.getItem(roomKey(roomId));
 98 |     if (raw === null) return [];
 99 |     const data: unknown = JSON.parse(raw);
~~~

### Lines 100–109

Validate every item and check ID uniqueness. A single invalid record prevents loading and later overwriting the saved scene.

~~~text
100 |     if (
101 |         !Array.isArray(data) ||
102 |         !data.every(validShape) ||
103 |         new Set(data.map((shape) => shape.id)).size !== data.length
104 |     ) {
105 |         throw new Error("Invalid saved drawing");
106 |     }
107 |     return data;
108 | }
109 |
~~~

### Lines 110–116

Serialize only committed shapes in layer order. Storage errors propagate to the hook for a visible warning.

~~~text
110 | export function saveRoom(
111 |     storage: Pick<Storage, "setItem">,
112 |     roomId: string,
113 |     shapes: Shape[]
114 | ) {
115 |     storage.setItem(roomKey(roomId), JSON.stringify(shapes));
116 | }
~~~

[Study index](../README.md) · [Previous](32-canvas.md) · [Next](34-useRoomDrawing.md)
