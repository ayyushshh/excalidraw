# draw/types.ts

[Study index](../README.md) · [Previous](04-page.md) · [Next](06-DrawingCanvas.md) · [Open source](../../draw/types.ts)

### Lines 1–13

Tool lists valid UI modes. Pointer and Hand are tools even though they never produce stored shapes.

~~~text
  1 | export type Tool =
  2 |     | "Rectangle"
  3 |     | "Circle"
  4 |     | "Line"
  5 |     | "Arrow"
  6 |     | "Diamond"
  7 |     | "Text"
  8 |     | "Image"
  9 |     | "Pointer"
 10 |     | "Hand"
 11 |     | "Eraser"
 12 |     | "Pencil";
 13 |
~~~

### Lines 14–24

Stroke and text fields are separate so a pencil never requires a font.

~~~text
 14 | export type StrokeStyle = {
 15 |     color: string;
 16 |     strokeWidth: number;
 17 |     strokeStyle: "solid" | "dashed" | "dotted";
 18 | };
 19 | export type TextStyle = {
 20 |     fontSize: number;
 21 |     fontFamily: "handwritten" | "sans" | "mono";
 22 |     fontWeight: "normal" | "bold" | "extra-bold";
 23 |     align: "left" | "center" | "right";
 24 | };
~~~

### Lines 25–32

The panel needs a complete Style. Intersection combines the two families and adds appearance controls.

~~~text
 25 | export type Style = StrokeStyle &
 26 |     TextStyle & {
 27 |         fill: string;
 28 |         opacity: number;
 29 |         roughness: "architect" | "artist" | "cartoonist";
 30 |         edge: "sharp" | "rounded";
 31 |     };
 32 |
~~~

### Lines 33–46

Base is shared. Partial permits older shape data with missing fields. Box and Segment describe different coordinate systems.

~~~text
 33 | // Optional fields keep drawings made before the style panel readable.
 34 | type Base = { id: string; opacity?: number };
 35 | type Stroke = Base & { color: string } & Partial<StrokeStyle>;
 36 | type Geometric = Stroke & Partial<Pick<Style, "roughness">>;
 37 | type Box = Point & { width: number; height: number };
 38 | type Closed = Geometric & Box & { fill?: string };
 39 | type Segment = Geometric & {
 40 |     x1: number;
 41 |     y1: number;
 42 |     x2: number;
 43 |     y2: number;
 44 |     strokeWidth: number;
 45 | };
 46 |
~~~

### Lines 47–65

The type field identifies each shape variant. Only arrows have an optional bend. Its X and Y values measure displacement from the midpoint between the endpoints. Straight arrows omit it.

~~~text
 47 | export type Shape =
 48 |     | (Closed & { type: "rect"; edge?: Style["edge"] })
 49 |     | (Closed & { type: "diamond"; edge?: Style["edge"] })
 50 |     | (Closed & { type: "circle" })
 51 |     | (Segment & { type: "line" })
 52 |     | (Segment & { type: "arrow"; bend?: Point })
 53 |     | (Stroke &
 54 |           Point & { type: "pencil"; points: number[]; strokeWidth: number })
 55 |     | (Base &
 56 |           Point &
 57 |           Partial<TextStyle> & {
 58 |               type: "text";
 59 |               text: string;
 60 |               color: string;
 61 |               fontSize: number;
 62 |               fontWeight: TextStyle["fontWeight"];
 63 |           })
 64 |     | (Base & Box & { type: "image"; src: string; color?: string });
 65 |
~~~

### Lines 66–70

A Point is shared by screen and world helpers. The caller determines its coordinate system.

~~~text
 66 | export type Point = {
 67 |     x: number;
 68 |     y: number;
 69 | };
 70 |
~~~

### Lines 71–77

Prefer the browser UUID generator. The fallback combines time and randomness when unavailable.

~~~text
 71 | export function createShapeId() {
 72 |     return (
 73 |         globalThis.crypto?.randomUUID?.() ??
 74 |         `${Date.now()}-${Math.random().toString(36).slice(2)}`
 75 |     );
 76 | }
 77 |
~~~

### Lines 78–80

SetShapes accepts either a replacement or an updater. Extract reuses the two segment variants for handles.

~~~text
 78 | export type SetShapes = React.Dispatch<React.SetStateAction<Shape[]>>;
 79 | export type SetSelection = React.Dispatch<React.SetStateAction<string[]>>;
 80 | export type SegmentShape = Extract<Shape, { type: "line" | "arrow" }>;
~~~

[Study index](../README.md) · [Previous](04-page.md) · [Next](06-DrawingCanvas.md)
