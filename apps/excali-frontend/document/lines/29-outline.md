# draw/utils/outline.ts

[Study index](../README.md) · [Previous](28-Controls.md) · [Next](30-TextEditor.md) · [Open source](../../draw/utils/outline.ts)

### Lines 1–6

A Scene callback describes how Konva should draw a shape in local coordinates.

~~~text
  1 | import type Konva from "konva";
  2 | import type { Point, Shape, Style } from "../types";
  3 |
  4 | type Scene = (context: Konva.Context, node: Konva.Shape) => void;
  5 |
  6 | // Local coordinates and a stable seed keep the ink fixed while moving the Stage.
~~~

### Lines 7–15

Turn a stable shape ID into repeatable noise. The same ID gives the same bends on redraw. A duplicate has a new seed.

~~~text
  7 | function noiseFor(id: string) {
  8 |     let seed = 17;
  9 |     for (const letter of id) seed = Math.imul(seed, 31) + letter.charCodeAt(0);
 10 |     return () => {
 11 |         seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
 12 |         return seed / 2147483648 - 1;
 13 |     };
 14 | }
 15 |
~~~

### Lines 16–22

Move a limited distance toward a neighboring vertex to leave room for a rounded corner.

~~~text
 16 | function toward(from: Point, to: Point, distance: number) {
 17 |     const dx = to.x - from.x,
 18 |         dy = to.y - from.y;
 19 |     const ratio = Math.min(0.25, distance / (Math.hypot(dx, dy) || 1));
 20 |     return { x: from.x + dx * ratio, y: from.y + dy * ratio };
 21 | }
 22 |
~~~

### Lines 23–27

Average two points to find a smooth transition.

~~~text
 23 | function midpoint(a: Point, b: Point) {
 24 |     return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
 25 | }
 26 |
 27 | // Add smooth bends between fixed endpoints. Limit the sample count on long edges.
~~~

### Lines 28–46

Measure an edge and choose how many points it needs. Add controlled sideways displacement for a hand-drawn effect.

~~~text
 28 | function bend(a: Point, b: Point, amount: number, noise: () => number) {
 29 |     const dx = b.x - a.x,
 30 |         dy = b.y - a.y;
 31 |     const length = Math.hypot(dx, dy);
 32 |     const count = amount
 33 |         ? Math.min(80, Math.max(2, Math.ceil(length / 42)))
 34 |         : 1;
 35 |     const points: Point[] = [];
 36 |     for (let i = 1; i < count; i++) {
 37 |         const shift =
 38 |             (noise() * Math.min(amount, length * 0.1)) / (length || 1);
 39 |         points.push({
 40 |             x: a.x + (dx * i) / count - dy * shift,
 41 |             y: a.y + (dy * i) / count + dx * shift,
 42 |         });
 43 |     }
 44 |     return points;
 45 | }
 46 |
~~~

### Lines 47–55

Trace the samples using the drawing context and finish at the requested endpoint.

~~~text
 47 | function trace(ctx: Konva.Context, points: Point[], end: Point) {
 48 |     points.forEach((p, i) => {
 49 |         const next = points[i + 1];
 50 |         const stop = next ? midpoint(p, next) : end;
 51 |         ctx.quadraticCurveTo(p.x, p.y, stop.x, stop.y);
 52 |     });
 53 |     if (!points.length) ctx.lineTo(end.x, end.y);
 54 | }
 55 |
~~~

### Lines 56–60

Convert the roughness setting into an amount. Use native drawing where possible and a seeded function for the custom path.

~~~text
 56 | export function outline(
 57 |     shape: Shape,
 58 |     radius: number,
 59 |     roughness: Style["roughness"]
 60 | ): Scene | undefined {
~~~

### Lines 61–67

Curved arrows bypass the straight custom scene. Their native Konva points already describe the complete path.

~~~text
 61 |     // A curved arrow already has its full path in the Konva points array.
 62 |     if (shape.type === "arrow" && shape.bend) return;
 63 |     // Architect uses Konva's native shapes, except for our custom diamond.
 64 |     const amount = { architect: 0, artist: 2.8, cartoonist: 6 }[roughness];
 65 |     if (!amount && shape.type !== "diamond") return;
 66 |     const noise = noiseFor(shape.id);
 67 |
~~~

### Lines 68–76

Derive the segment vector from its endpoints. Trace the body from the local origin.

~~~text
 68 |     if (shape.type === "line" || shape.type === "arrow") {
 69 |         const start = { x: 0, y: 0 },
 70 |             end = { x: shape.x2 - shape.x1, y: shape.y2 - shape.y1 };
 71 |         const points = bend(start, end, amount, noise);
 72 |         return (ctx, node) => {
 73 |             ctx.beginPath();
 74 |             ctx.moveTo(0, 0);
 75 |             trace(ctx, points, end);
 76 |             ctx.strokeShape(node);
~~~

### Lines 77–90

Rotate the arrowhead using the segment angle. Translate the context to the end so the point follows the handle.

~~~text
 77 |             if (shape.type === "arrow") {
 78 |                 ctx.save();
 79 |                 ctx.translate(end.x, end.y);
 80 |                 ctx.rotate(Math.atan2(end.y, end.x));
 81 |                 ctx.beginPath();
 82 |                 ctx.moveTo(0, 0);
 83 |                 ctx.lineTo(-14, 6);
 84 |                 ctx.lineTo(-14, -6);
 85 |                 ctx.closePath();
 86 |                 ctx.fillShape(node);
 87 |                 ctx.restore();
 88 |             }
 89 |         };
 90 |     }
~~~

### Lines 91–111

Approximate the ellipse with samples around its radii. The seeded offsets produce a stable outline.

~~~text
 91 |     if (shape.type === "circle") {
 92 |         const rx = shape.width / 2,
 93 |             ry = shape.height / 2;
 94 |         const wobble = Math.min(amount, rx * 0.15, ry * 0.15);
 95 |         const points = Array.from({ length: 32 }, (_, i) => {
 96 |             const angle = (i * Math.PI) / 16;
 97 |             const offset = wobble * noise();
 98 |             return {
 99 |                 x: (rx + offset) * Math.cos(angle),
100 |                 y: (ry + offset) * Math.sin(angle),
101 |             };
102 |         });
103 |         const start = midpoint(points[31], points[0]);
104 |         return (ctx, node) => {
105 |             ctx.beginPath();
106 |             ctx.moveTo(start.x, start.y);
107 |             trace(ctx, points, start);
108 |             ctx.closePath();
109 |             ctx.fillStrokeShape(node);
110 |         };
111 |     }
~~~

### Lines 112–129

Choose the four local corners of a diamond or rectangle from its dimensions.

~~~text
112 |     if (shape.type !== "diamond" && shape.type !== "rect") return;
113 |     const { width: w, height: h } = shape;
114 |     const corners =
115 |         shape.type === "diamond"
116 |             ? [
117 |                   { x: w / 2, y: 0 },
118 |                   { x: w, y: h / 2 },
119 |                   { x: w / 2, y: h },
120 |                   { x: 0, y: h / 2 },
121 |               ]
122 |             : [
123 |                   { x: 0, y: 0 },
124 |                   { x: w, y: 0 },
125 |                   { x: w, y: h },
126 |                   { x: 0, y: h },
127 |               ];
128 |
129 |     // Reuse the diamond's corner insets for rounded rectangles too.
~~~

### Lines 130–142

Compute the points before and after each corner and the bent edge between them.

~~~text
130 |     const edges = corners.map((corner, i) => {
131 |         const previous = corners[(i + 3) % 4];
132 |         const from = toward(previous, corner, radius);
133 |         const before = toward(corner, previous, radius);
134 |         const after = toward(corner, corners[(i + 1) % 4], radius);
135 |         return {
136 |             corner,
137 |             from,
138 |             before,
139 |             after,
140 |             points: bend(from, before, amount, noise),
141 |         };
142 |     });
~~~

### Lines 143–155

Trace the edges, round the corners, close the path and let Konva apply fill and stroke.

~~~text
143 |     return (ctx, node) => {
144 |         ctx.beginPath();
145 |         ctx.moveTo(edges[0].from.x, edges[0].from.y);
146 |         for (const { corner, before, after, points } of edges) {
147 |             trace(ctx, points, before);
148 |             if (radius)
149 |                 ctx.quadraticCurveTo(corner.x, corner.y, after.x, after.y);
150 |         }
151 |         ctx.closePath();
152 |         ctx.fillStrokeShape(node);
153 |     };
154 | }
155 |
~~~

### Lines 156–164

arrowPoints returns numbers relative to the first endpoint. A straight arrow still needs only two pairs.

~~~text
156 | // Sample a quadratic through the dragged midpoint. Konva uses the same points
157 | // for the visible stroke, arrowhead direction, hit testing and selection bounds.
158 | export function arrowPoints(
159 |     shape: Extract<Shape, { type: "arrow" }>
160 | ): number[] {
161 |     const dx = shape.x2 - shape.x1;
162 |     const dy = shape.y2 - shape.y1;
163 |     if (!shape.bend) return [0, 0, dx, dy];
164 |
~~~

### Lines 165–171

Use more samples for a deeper bend. The even step count always samples the handle at t = 0.5. The upper bound controls rendering cost.

~~~text
165 |     const { x, y } = shape.bend;
166 |     const distance = Math.hypot(x, y);
167 |     // An even count includes t = 0.5 exactly. More curvature needs more samples.
168 |     const steps = Math.min(
169 |         256,
170 |         Math.max(32, 2 * Math.ceil(Math.sqrt(distance * 5)))
171 |     );
~~~

### Lines 172–177

A stable seed supplies a small style variation for rough arrows. The architect preset leaves the quadratic exact.

~~~text
172 |     const roughness = { architect: 0, artist: 2.8, cartoonist: 6 }[
173 |         shape.roughness ?? "architect"
174 |     ];
175 |     const noise = noiseFor(shape.id);
176 |     const phase = noise() * Math.PI;
177 |     const points: number[] = [];
~~~

### Lines 178–184

Walk from zero to one. The chord contributes the linear part. The weight 4t(1−t) adds the bend and peaks at the middle. Roughness vanishes at both ends and at the handle.

~~~text
178 |     for (let i = 0; i <= steps; i++) {
179 |         const t = i / steps;
180 |         // The weight is zero at both ends and one at the handle.
181 |         const weight = 4 * t * (1 - t);
182 |         const wobble =
183 |             roughness *
184 |             Math.sin(phase + 10 * Math.PI * t) *
~~~

### Lines 185–190

Append alternating local X and Y values. Konva uses the last pair of samples to orient the arrowhead.

~~~text
185 |             weight *
186 |             (1 - weight);
187 |         points.push(dx * t + weight * x + wobble, dy * t + weight * y - wobble);
188 |     }
189 |     return points;
190 | }
~~~

[Study index](../README.md) · [Previous](28-Controls.md) · [Next](30-TextEditor.md)
