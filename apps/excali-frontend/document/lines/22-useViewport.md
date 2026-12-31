# draw/hooks/useViewport.ts

[Study index](../README.md) · [Previous](21-useCanvasSize.md) · [Next](23-ZoomControls.md) · [Open source](../../draw/hooks/useViewport.ts)

### Lines 1–10

Import pure camera functions so buttons, mouse and touch use the same geometry.

~~~text
  1 | import { useEffect, useRef, useState, type RefObject } from "react";
  2 | import type { Point, Tool } from "../types";
  3 | import {
  4 |     clientToScreen,
  5 |     INITIAL_VIEWPORT,
  6 |     panBy,
  7 |     screenCenter,
  8 |     zoomAt,
  9 | } from "../utils/coordinates";
 10 |
~~~

### Lines 11–20

Convert two touch points to screen coordinates. Average their positions and measure distance with a lower bound of one.

~~~text
 11 | type Pinch = { center: Point; distance: number };
 12 | function measurePinch(touches: TouchList, bounds: DOMRect): Pinch {
 13 |     const a = clientToScreen(touches[0], bounds);
 14 |     const b = clientToScreen(touches[1], bounds);
 15 |     return {
 16 |         center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
 17 |         distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
 18 |     };
 19 | }
 20 |
~~~

### Lines 21–31

The viewport controls Stage translation and scale. The two booleans set cursor feedback. interruptRef connects navigation to canvas cleanup.

~~~text
 21 | export function useViewport(
 22 |     containerRef: RefObject<HTMLDivElement | null>,
 23 |     tool: Tool,
 24 |     toolSession: number
 25 | ) {
 26 |     const [viewport, setViewport] = useState(INITIAL_VIEWPORT);
 27 |     const [spaceHeld, setSpaceHeld] = useState(false);
 28 |     const [panning, setPanning] = useState(false);
 29 |     // The canvas registers cleanup for the current draft, eraser and Konva drag.
 30 |     const interruptRef = useRef<(() => void) | null>(null);
 31 |
~~~

### Lines 32–41

Button zoom anchors at the visible center. A null factor restores scale one around that anchor.

~~~text
 32 |     function zoom(factor: number | null) {
 33 |         const container = containerRef.current;
 34 |         if (!container) return;
 35 |         interruptRef.current?.();
 36 |         const center = screenCenter(container.getBoundingClientRect());
 37 |         setViewport((view) =>
 38 |             zoomAt(view, center, factor === null ? 1 : view.scale * factor)
 39 |         );
 40 |     }
 41 |
~~~

### Lines 42–46

Reset also restores the initial translation. Both commands interrupt ongoing gestures.

~~~text
 42 |     function reset() {
 43 |         interruptRef.current?.();
 44 |         setViewport(INITIAL_VIEWPORT);
 45 |     }
 46 |
~~~

### Lines 47–57

Register native navigation handlers for a session. Local variables hold the most recent mouse, finger and pinch positions.

~~~text
 47 |     useEffect(() => {
 48 |         if (!containerRef.current) return;
 49 |         const surface = containerRef.current;
 50 |         let space = false;
 51 |         let primaryDown = false;
 52 |         let mouse: Point | null = null;
 53 |         let finger: Point | null = null;
 54 |         let pinch: Pinch | null = null;
 55 |         let navigatingTouch = false;
 56 |         const interrupt = () => interruptRef.current?.();
 57 |
~~~

### Lines 58–73

Reset transient navigation on blur and notify the canvas to release unfinished work.

~~~text
 58 |         function stopNavigation() {
 59 |             mouse = null;
 60 |             finger = null;
 61 |             pinch = null;
 62 |             navigatingTouch = false;
 63 |             space = false;
 64 |             primaryDown = false;
 65 |             setSpaceHeld(false);
 66 |             setPanning(false);
 67 |         }
 68 |
 69 |         function blur() {
 70 |             stopNavigation();
 71 |             interrupt();
 72 |         }
 73 |
~~~

### Lines 74–97

Space starts temporary Hand mode outside editable controls. Ignore repeats and modified shortcuts.

~~~text
 74 |         function keyDown(event: KeyboardEvent) {
 75 |             if (
 76 |                 event.code !== "Space" ||
 77 |                 event.ctrlKey ||
 78 |                 event.metaKey ||
 79 |                 event.altKey
 80 |             )
 81 |                 return;
 82 |             const target = event.target;
 83 |             if (
 84 |                 target instanceof HTMLElement &&
 85 |                 (target.isContentEditable ||
 86 |                     target.closest(
 87 |                         "input,textarea,select,.properties button,.edit-controls button"
 88 |                     ))
 89 |             )
 90 |                 return;
 91 |             event.preventDefault();
 92 |             if (space || event.repeat) return;
 93 |             space = true;
 94 |             setSpaceHeld(true);
 95 |             interrupt();
 96 |         }
 97 |
~~~

### Lines 98–103

Key release restores the previous cursor mode.

~~~text
 98 |         function keyUp(event: KeyboardEvent) {
 99 |             if (event.code !== "Space") return;
100 |             space = false;
101 |             setSpaceHeld(false);
102 |         }
103 |
~~~

### Lines 104–115

Normalize wheel deltas in lines, pages or pixels. Ignore wheel changes during a competing drag.

~~~text
104 |         function wheel(event: WheelEvent) {
105 |             event.preventDefault();
106 |             if (mouse || navigatingTouch) return;
107 |             interrupt();
108 |             const bounds = surface.getBoundingClientRect();
109 |             const unit =
110 |                 event.deltaMode === 1
111 |                     ? 16
112 |                     : event.deltaMode === 2
113 |                       ? bounds.height
114 |                       : 1;
115 |             const dx = event.deltaX * unit;
~~~

### Lines 116–129

Ctrl or Command zooms around the pointer. Shift pans horizontally. An ordinary wheel pans on both axes.

~~~text
116 |             const dy = event.deltaY * unit;
117 |             if (event.ctrlKey || event.metaKey) {
118 |                 const anchor = clientToScreen(event, bounds);
119 |                 const factor = Math.exp(-dy * 0.005);
120 |                 setViewport((view) =>
121 |                     zoomAt(view, anchor, view.scale * factor)
122 |                 );
123 |             } else if (event.shiftKey) {
124 |                 setViewport((view) => panBy(view, -(dx || dy), 0));
125 |             } else {
126 |                 setViewport((view) => panBy(view, -dx, -dy));
127 |             }
128 |         }
129 |         // Capture pan gestures before Konva can start a shape drag or a click.
~~~

### Lines 130–148

Capture Hand, middle-button or Space gestures before Konva receives them. Ordinary primary presses continue to the Stage.

~~~text
130 |         function mouseDown(event: MouseEvent) {
131 |             if (
132 |                 event.button === 0 &&
133 |                 !space &&
134 |                 tool !== "Hand" &&
135 |                 !mouse &&
136 |                 !navigatingTouch
137 |             ) {
138 |                 primaryDown = true;
139 |                 return;
140 |             }
141 |             event.preventDefault();
142 |             event.stopPropagation();
143 |             if (event.button > 1 || navigatingTouch) return;
144 |             interrupt();
145 |             mouse = { x: event.clientX, y: event.clientY };
146 |             setPanning(true);
147 |         }
148 |
~~~

### Lines 149–169

Check the button mask for missed releases. A valid pan adds the screen delta to the viewport at any scale.

~~~text
149 |         function mouseMove(event: MouseEvent) {
150 |             // A release outside the window can leave a draft without a mouseup.
151 |             if (primaryDown && !(event.buttons & 1)) {
152 |                 primaryDown = false;
153 |                 interrupt();
154 |             }
155 |             if (!mouse) return;
156 |             event.stopPropagation();
157 |             // The buttons mask uses 1 for left and 4 for middle.
158 |             if (!(event.buttons & 5)) {
159 |                 mouse = null;
160 |                 setPanning(false);
161 |                 return;
162 |             }
163 |             // Dragging moves the Stage by the screen delta, regardless of scale.
164 |             const dx = event.clientX - mouse.x;
165 |             const dy = event.clientY - mouse.y;
166 |             mouse = { x: event.clientX, y: event.clientY };
167 |             setViewport((view) => panBy(view, dx, dy));
168 |         }
169 |
~~~

### Lines 170–185

End the mouse gesture. Release outside the surface cancels unfinished canvas input.

~~~text
170 |         function mouseUp(event: MouseEvent) {
171 |             const wasPressed = primaryDown;
172 |             primaryDown = false;
173 |             if (mouse) {
174 |                 event.stopPropagation();
175 |                 mouse = null;
176 |                 setPanning(false);
177 |             } else if (
178 |                 wasPressed &&
179 |                 event.target instanceof Node &&
180 |                 !surface.contains(event.target)
181 |             ) {
182 |                 interrupt();
183 |             }
184 |         }
185 |
~~~

### Lines 186–201

A second finger or the Hand tool takes ownership. Measure the starting pinch or single finger.

~~~text
186 |         function touchStart(event: TouchEvent) {
187 |             const touches = event.touches;
188 |             if (touches.length < 2 && tool !== "Hand" && !navigatingTouch)
189 |                 return;
190 |             event.preventDefault();
191 |             event.stopPropagation();
192 |             interrupt();
193 |             navigatingTouch = true;
194 |             setPanning(true);
195 |             const bounds = surface.getBoundingClientRect();
196 |             if (touches.length >= 2) {
197 |                 pinch = measurePinch(touches, bounds);
198 |                 finger = null;
199 |             } else finger = clientToScreen(touches[0], bounds);
200 |         }
201 |
~~~

### Lines 202–219

The ratio of new to old finger distance controls zoom. A moving midpoint pans at the same time.

~~~text
202 |         function touchMove(event: TouchEvent) {
203 |             if (!navigatingTouch) return;
204 |             event.preventDefault();
205 |             event.stopPropagation();
206 |             const bounds = surface.getBoundingClientRect();
207 |             if (event.touches.length >= 2 && pinch) {
208 |                 const previous = pinch;
209 |                 const next = measurePinch(event.touches, bounds);
210 |                 const ratio = next.distance / previous.distance;
211 |                 setViewport((view) =>
212 |                     zoomAt(
213 |                         view,
214 |                         previous.center,
215 |                         view.scale * ratio,
216 |                         next.center
217 |                     )
218 |                 );
219 |                 pinch = next;
~~~

### Lines 220–229

One-finger navigation uses the difference between consecutive screen points.

~~~text
220 |             } else if (finger && event.touches.length === 1) {
221 |                 const previous = finger;
222 |                 const next = clientToScreen(event.touches[0], bounds);
223 |                 setViewport((view) =>
224 |                     panBy(view, next.x - previous.x, next.y - previous.y)
225 |                 );
226 |                 finger = next;
227 |             }
228 |         }
229 |
~~~

### Lines 230–247

Cancel or finish touch navigation. Lifting one finger after a pinch must not start a new drawing.

~~~text
230 |         function touchEnd(event: TouchEvent) {
231 |             if (event.type === "touchcancel") interrupt();
232 |             if (!navigatingTouch) return;
233 |             event.stopPropagation();
234 |             // Never resume a drawing with the finger left after a pinch.
235 |             pinch =
236 |                 event.touches.length >= 2
237 |                     ? measurePinch(
238 |                           event.touches,
239 |                           surface.getBoundingClientRect()
240 |                       )
241 |                     : null;
242 |             finger = null;
243 |             if (!event.touches.length) {
244 |                 navigatingTouch = false;
245 |                 setPanning(false);
246 |             }
247 |         }
~~~

### Lines 248–271

Attach listeners with a shared AbortController. Cleanup releases them together on session changes.

~~~text
248 |
249 |         const controller = new AbortController();
250 |         const options = {
251 |             capture: true,
252 |             passive: false,
253 |             signal: controller.signal,
254 |         };
255 |         window.addEventListener("keydown", keyDown, options);
256 |         window.addEventListener("keyup", keyUp, options);
257 |         window.addEventListener("blur", blur, { signal: controller.signal });
258 |         window.addEventListener("mousemove", mouseMove, options);
259 |         window.addEventListener("mouseup", mouseUp, options);
260 |         surface.addEventListener("wheel", wheel, options);
261 |         surface.addEventListener("mousedown", mouseDown, options);
262 |         surface.addEventListener("touchstart", touchStart, options);
263 |         surface.addEventListener("touchmove", touchMove, options);
264 |         surface.addEventListener("touchend", touchEnd, options);
265 |         surface.addEventListener("touchcancel", touchEnd, options);
266 |         return () => {
267 |             controller.abort();
268 |             stopNavigation();
269 |         };
270 |     }, [containerRef, tool, toolSession]);
271 |
~~~

### Lines 272–278

Choose grabbing during movement, grab for navigation and the regular tool cursor otherwise.

~~~text
272 |     const cursor = panning
273 |         ? "grabbing"
274 |         : spaceHeld || tool === "Hand"
275 |           ? "grab"
276 |           : "default";
277 |     return { viewport, interruptRef, cursor, zoom, reset };
278 | }
~~~

[Study index](../README.md) · [Previous](21-useCanvasSize.md) · [Next](23-ZoomControls.md)
