# draw/utils/coordinates.ts

[Study index](../README.md) · [Previous](19-useEraser.md) · [Next](21-useCanvasSize.md) · [Open source](../../draw/utils/coordinates.ts)

### Lines 1–7

A viewport is a translation plus scale. Defaults place the world origin at the screen origin. The zoom range is 10 to 500 percent.

~~~text
  1 | import type { Point } from "../types";
  2 |
  3 | export type Viewport = Point & { scale: number };
  4 | export const INITIAL_VIEWPORT: Viewport = { x: 0, y: 0, scale: 1 };
  5 | export const MIN_SCALE = 0.1;
  6 | export const MAX_SCALE = 5;
  7 |
~~~

### Lines 8–15

Subtract the surface bounds from browser client pixels. Konva pointer positions already start in screen space.

~~~text
  8 | // Client pixels start at the browser window. Screen pixels start at the Stage.
  9 | export function clientToScreen(
 10 |     client: { clientX: number; clientY: number },
 11 |     bounds: Pick<DOMRect, "left" | "top">
 12 | ): Point {
 13 |     return { x: client.clientX - bounds.left, y: client.clientY - bounds.top };
 14 | }
 15 |
~~~

### Lines 16–19

Halving dimensions gives the screen anchor for zoom controls and image placement.

~~~text
 16 | export function screenCenter(size: { width: number; height: number }): Point {
 17 |     return { x: size.width / 2, y: size.height / 2 };
 18 | }
 19 |
~~~

### Lines 20–27

Forward conversion scales the world position and adds translation. Use this when aligning the DOM editor.

~~~text
 20 | // The Stage scales world coordinates, then translates them in screen pixels.
 21 | export function worldToScreen(world: Point, view: Viewport): Point {
 22 |     return {
 23 |         x: world.x * view.scale + view.x,
 24 |         y: world.y * view.scale + view.y,
 25 |     };
 26 | }
 27 |
~~~

### Lines 28–34

Inverse conversion subtracts the translation first and then divides by scale. Use it for mouse input.

~~~text
 28 | export function screenToWorld(screen: Point, view: Viewport): Point {
 29 |     return {
 30 |         x: (screen.x - view.x) / view.scale,
 31 |         y: (screen.y - view.y) / view.scale,
 32 |     };
 33 | }
 34 |
~~~

### Lines 35–38

Pan changes only translation. A screen movement always feels the same at a given pixel distance.

~~~text
 35 | export function panBy(view: Viewport, dx: number, dy: number): Viewport {
 36 |     return { ...view, x: view.x + dx, y: view.y + dy };
 37 | }
 38 |
~~~

### Lines 39–44

The optional second anchor defaults to the first. Pinch can move the midpoint while zooming.

~~~text
 39 | export function zoomAt(
 40 |     view: Viewport,
 41 |     anchor: Point,
 42 |     requestedScale: number,
 43 |     nextAnchor = anchor
 44 | ): Viewport {
~~~

### Lines 45–48

Clamp the requested scale. Find which world point was under the old anchor before changing anything.

~~~text
 45 |     const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, requestedScale));
 46 |     const world = screenToWorld(anchor, view);
 47 |     // Solve screen = world * scale + offset so the same point stays under
 48 |     // the pointer (or follows the moving midpoint of a pinch).
~~~

### Lines 49–54

Subtract the scaled world coordinates from the target anchor to solve for the new translation.

~~~text
 49 |     return {
 50 |         scale,
 51 |         x: nextAnchor.x - world.x * scale,
 52 |         y: nextAnchor.y - world.y * scale,
 53 |     };
 54 | }
~~~

[Study index](../README.md) · [Previous](19-useEraser.md) · [Next](21-useCanvasSize.md)
