# draw/utils/geometry.ts

[Study index](../README.md) · [Previous](07-useDrawing.md) · [Next](09-ShapeNode.md) · [Open source](../../draw/utils/geometry.ts)

### Lines 1–2

Type-only imports let Node exercise the math without mounting React.

~~~text
  1 | import type { Shape, Tool, Point, Style, SegmentShape } from "../types";
  2 |
~~~

### Lines 3–11

Minimum coordinates and absolute differences normalize drags in every direction.

~~~text
  3 | export function normalizeBox(start: Point, end: Point) {
  4 |     return {
  5 |         x: Math.min(start.x, end.x),
  6 |         y: Math.min(start.y, end.y),
  7 |         width: Math.abs(end.x - start.x),
  8 |         height: Math.abs(end.y - start.y),
  9 |     };
 10 | }
 11 |
~~~

### Lines 12–21

createDraft combines the tool, ID, start and end, optional circle constraint and current style.

~~~text
 12 | export function createDraft(
 13 |     tool: Tool,
 14 |     id: string,
 15 |     start: Point,
 16 |     end: Point,
 17 |     constrainCircle: boolean,
 18 |     style: Style
 19 | ): Shape | null {
 20 |     const box = normalizeBox(start, end);
 21 |
~~~

### Lines 22–39

Rectangle and diamond both store the normalized box. Their discriminators determine the renderer.

~~~text
 22 |     if (tool === "Rectangle") {
 23 |         return {
 24 |             id,
 25 |             type: "rect",
 26 |             ...box,
 27 |             color: style.color,
 28 |         };
 29 |     }
 30 |
 31 |     if (tool === "Diamond") {
 32 |         return {
 33 |             id,
 34 |             type: "diamond",
 35 |             ...box,
 36 |             color: style.color,
 37 |         };
 38 |     }
 39 |
~~~

### Lines 40–49

An ellipse starts with the box dimensions. Shift promotes both dimensions to the longer one.

~~~text
 40 |     if (tool === "Circle") {
 41 |         let width = box.width;
 42 |         let height = box.height;
 43 |
 44 |         if (constrainCircle) {
 45 |             const size = Math.max(width, height);
 46 |             width = size;
 47 |             height = size;
 48 |         }
 49 |
~~~

### Lines 50–67

Signs preserve the drag direction. Rebuild the box to keep the start corner fixed, then store the center.

~~~text
 50 |         const directionX = Math.sign(end.x - start.x) || 1;
 51 |         const directionY = Math.sign(end.y - start.y) || 1;
 52 |         const circleBox = normalizeBox(start, {
 53 |             x: start.x + directionX * width,
 54 |             y: start.y + directionY * height,
 55 |         });
 56 |
 57 |         return {
 58 |             id,
 59 |             type: "circle",
 60 |             x: circleBox.x + circleBox.width / 2,
 61 |             y: circleBox.y + circleBox.height / 2,
 62 |             width: circleBox.width,
 63 |             height: circleBox.height,
 64 |             color: style.color,
 65 |         };
 66 |     }
 67 |
~~~

### Lines 68–80

A segment keeps endpoint order. Swapping the endpoints would reverse an arrow.

~~~text
 68 |     if (tool === "Line" || tool === "Arrow") {
 69 |         return {
 70 |             id,
 71 |             type: tool === "Line" ? "line" : "arrow",
 72 |             x1: start.x,
 73 |             y1: start.y,
 74 |             x2: end.x,
 75 |             y2: end.y,
 76 |             strokeWidth: style.strokeWidth,
 77 |             color: style.color,
 78 |         };
 79 |     }
 80 |
~~~

### Lines 81–83

Unhandled tools have no geometric draft. Text, upload and Pencil use their own input paths.

~~~text
 81 |     return null;
 82 | }
 83 |
~~~

### Lines 84–92

Two distinct pencil samples require four numbers. A line or arrow must span at least three world units.

~~~text
 84 | export function isDrawableShape(shape: Shape) {
 85 |     if (shape.type === "pencil") {
 86 |         return shape.points.length >= 4;
 87 |     }
 88 |
 89 |     if (shape.type === "line" || shape.type === "arrow") {
 90 |         return Math.hypot(shape.x2 - shape.x1, shape.y2 - shape.y1) >= 3;
 91 |     }
 92 |
~~~

### Lines 93–103

Box shapes require a sufficient extent on at least one axis.

~~~text
 93 |     if (
 94 |         shape.type === "rect" ||
 95 |         shape.type === "circle" ||
 96 |         shape.type === "diamond"
 97 |     ) {
 98 |         return shape.width >= 3 || shape.height >= 3;
 99 |     }
100 |
101 |     return true;
102 | }
103 |
~~~

### Lines 104–115

Derive Bounds from normalizeBox. Full containment compares all edges inclusively so contact with the boundary counts.

~~~text
104 | export type Bounds = ReturnType<typeof normalizeBox>;
105 |
106 | // Partial overlap is not enough for desktop-style box selection.
107 | export function containsBox(outer: Bounds, inner: Bounds) {
108 |     return (
109 |         inner.x >= outer.x &&
110 |         inner.y >= outer.y &&
111 |         inner.x + inner.width <= outer.x + outer.width &&
112 |         inner.y + inner.height <= outer.y + outer.height
113 |     );
114 | }
115 |
~~~

### Lines 116–127

Replace just the dragged endpoint and validate the result. Returning the same object signals rejection to the handle.

~~~text
116 | export function moveEndpoint(
117 |     shape: SegmentShape,
118 |     end: "start" | "end",
119 |     point: Point
120 | ) {
121 |     const next =
122 |         end === "start"
123 |             ? { ...shape, x1: point.x, y1: point.y }
124 |             : { ...shape, x2: point.x, y2: point.y };
125 |     return isDrawableShape(next) ? next : shape;
126 | }
127 |
~~~

### Lines 128–133

A transform snapshot stores position and two scale factors, independent of Konva.

~~~text
128 | export type NodeTransform = Point & { scaleX: number; scaleY: number };
129 |
130 | export function transformShape(
131 |     shape: Shape,
132 |     { x, y, scaleX, scaleY }: NodeTransform
133 | ): Shape {
~~~

### Lines 134–150

Compute the new end from the new start plus the scaled segment vector. For a curved arrow scale each component of its local bend by the matching axis. Translation leaves the offset unchanged.

~~~text
134 |     if (shape.type === "line" || shape.type === "arrow") {
135 |         return {
136 |             ...shape,
137 |             ...(shape.type === "arrow" && shape.bend
138 |                 ? {
139 |                       bend: {
140 |                           x: shape.bend.x * scaleX,
141 |                           y: shape.bend.y * scaleY,
142 |                       },
143 |                   }
144 |                 : {}),
145 |             x1: x,
146 |             y1: y,
147 |             x2: x + (shape.x2 - shape.x1) * scaleX,
148 |             y2: y + (shape.y2 - shape.y1) * scaleY,
149 |         };
150 |     }
~~~

### Lines 151–161

Unit scale is a translation. A resized pencil scales even entries as X and odd entries as Y.

~~~text
151 |     if (scaleX === 1 && scaleY === 1) return { ...shape, x, y };
152 |     if (shape.type === "pencil") {
153 |         return {
154 |             ...shape,
155 |             x,
156 |             y,
157 |             points: shape.points.map(
158 |                 (value, i) => value * (i % 2 === 0 ? scaleX : scaleY)
159 |             ),
160 |         };
161 |     }
~~~

### Lines 162–169

Text uses vertical scale to adjust font size with a minimum of eight.

~~~text
162 |     if (shape.type === "text") {
163 |         return {
164 |             ...shape,
165 |             x,
166 |             y,
167 |             fontSize: Math.max(8, shape.fontSize * scaleY),
168 |         };
169 |     }
~~~

### Lines 170–178

Box-like shapes apply both scale factors with a minimum dimension of four.

~~~text
170 |     return {
171 |         ...shape,
172 |         x,
173 |         y,
174 |         width: Math.max(4, shape.width * scaleX),
175 |         height: Math.max(4, shape.height * scaleY),
176 |     };
177 | }
178 |
~~~

### Lines 179–188

Extract the arrow branch. Add its stored displacement to the average of the two endpoints to place the draggable middle circle.

~~~text
179 | type ArrowShape = Extract<Shape, { type: "arrow" }>;
180 |
181 | // Store the displacement from the chord midpoint, so dragging and copying need no extra translation.
182 | export function arrowMiddle(shape: ArrowShape): Point {
183 |     return {
184 |         x: (shape.x1 + shape.x2) / 2 + (shape.bend?.x ?? 0),
185 |         y: (shape.y1 + shape.y2) / 2 + (shape.bend?.y ?? 0),
186 |     };
187 | }
188 |
~~~

### Lines 189–195

bendArrow takes the target in world coordinates and zoom as a separate value. Subtract the straight midpoint to obtain the two offsets.

~~~text
189 | export function bendArrow(
190 |     shape: ArrowShape,
191 |     point: Point,
192 |     scale: number
193 | ): ArrowShape {
194 |     const x = point.x - (shape.x1 + shape.x2) / 2;
195 |     const y = point.y - (shape.y1 + shape.y2) / 2;
~~~

### Lines 196–201

At four screen pixels or closer to the center, remove bend from a copy. An already straight arrow needs no update.

~~~text
196 |     if (Math.hypot(x, y) * scale <= 4) {
197 |         if (!shape.bend) return shape;
198 |         const straight = { ...shape };
199 |         delete straight.bend;
200 |         return straight;
201 |     }
~~~

### Lines 202–204

Return the original object on a repeated sample so release does not add an extra history entry. Otherwise keep the same endpoints and style.

~~~text
202 |     if (shape.bend?.x === x && shape.bend.y === y) return shape;
203 |     return { ...shape, bend: { x, y } };
204 | }
~~~

[Study index](../README.md) · [Previous](07-useDrawing.md) · [Next](09-ShapeNode.md)
