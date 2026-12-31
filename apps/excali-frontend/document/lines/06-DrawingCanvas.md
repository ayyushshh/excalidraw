# draw/DrawingCanvas.tsx

[Study index](../README.md) · [Previous](05-types.md) · [Next](07-useDrawing.md) · [Open source](../../draw/DrawingCanvas.tsx)

### Lines 1–18

The Stage owns event coordinates, the Layer owns visible nodes and the Transformer draws selection controls. Imports connect each specialized hook.

~~~text
  1 | "use client";
  2 |
  3 | import { useState, useRef, useLayoutEffect, useCallback } from "react";
  4 | import Konva from "konva";
  5 | import { Layer, Stage, Transformer } from "react-konva";
  6 | import ShapeNode from "./ShapeNode";
  7 | import type { Point, Shape, Tool, Style, SetShapes } from "./types";
  8 |
  9 | import {
 10 |     SelectionMarquee,
 11 |     EndpointHandles,
 12 | } from "./components/SelectionOverlay";
 13 | import type { Selection } from "./hooks/useSelection";
 14 | import { useDrawing } from "./hooks/useDrawing";
 15 | import { screenToWorld, type Viewport } from "./utils/coordinates";
 16 | import { useEraser } from "./hooks/useEraser";
 17 | import { useShapeTransform } from "./hooks/useShapeTransform";
 18 |
~~~

### Lines 19–36

Props describe values owned by the page and callbacks the canvas can invoke. editingId identifies the temporary HTML replacement.

~~~text
 19 | type TextShape = Extract<Shape, { type: "text" }>;
 20 |
 21 | type Props = {
 22 |     drawingStyle: Style;
 23 |     viewport: Viewport;
 24 |     size: { width: number; height: number };
 25 |     interruptRef: React.RefObject<(() => void) | null>;
 26 |     editingId?: string;
 27 |     tool: Tool;
 28 |     toolSession: number;
 29 |     shapes: Shape[];
 30 |     setShapes: SetShapes;
 31 |     selection: Selection;
 32 |     onComplete: (shape: Shape) => void;
 33 |     onTextStart: (point: Point, shape?: TextShape) => void;
 34 |     onImageError: (id: string) => void;
 35 | };
 36 |
~~~

### Lines 37–55

Unpack props once. The Stage ref gives event handlers access to live pointer data. A drag flag suppresses endpoint circles during body movement.

~~~text
 37 | export default function DrawingCanvas({
 38 |     drawingStyle,
 39 |     viewport,
 40 |     size,
 41 |     interruptRef,
 42 |     editingId,
 43 |     tool,
 44 |     toolSession,
 45 |     shapes,
 46 |     setShapes,
 47 |     selection,
 48 |     onComplete,
 49 |     onTextStart,
 50 |     onImageError,
 51 | }: Props) {
 52 |     const { ids, cancelMarquee } = selection;
 53 |     const [draggingSegment, setDraggingSegment] = useState(false);
 54 |     const stageRef = useRef<Konva.Stage>(null);
 55 |
~~~

### Lines 56–72

All three hooks share the scene. Transforms register nodes, drawing manages a draft and the eraser queries those same nodes.

~~~text
 56 |     const {
 57 |         transformerRef,
 58 |         nodeRefs,
 59 |         registerNode,
 60 |         handleDragEnd,
 61 |         handleTransformEnd,
 62 |     } = useShapeTransform(shapes, setShapes, ids, editingId);
 63 |     const drawing = useDrawing(tool, toolSession, onComplete, drawingStyle);
 64 |     const eraser = useEraser(
 65 |         stageRef,
 66 |         nodeRefs,
 67 |         shapes,
 68 |         setShapes,
 69 |         selection.setIds,
 70 |         viewport
 71 |     );
 72 |
~~~

### Lines 73–76

Remember a pressed node and pending text gesture without rendering a frame for each press.

~~~text
 73 |     const pressedNode = useRef<Konva.Node | null>(null);
 74 |     const pendingText = useRef(false);
 75 |     const cancelDrawing = drawing.cancel;
 76 |     const cancelErase = eraser.cancel;
~~~

### Lines 77–91

Install the cancellation function used by navigation and edit commands. Stop drawing, erasing and active Konva transforms before changing modes.

~~~text
 77 |     useLayoutEffect(() => {
 78 |         interruptRef.current = () => {
 79 |             pendingText.current = false;
 80 |             cancelMarquee();
 81 |             cancelDrawing();
 82 |             cancelErase();
 83 |             const transformer = transformerRef.current;
 84 |             if (transformer?.isTransforming()) transformer.stopTransform();
 85 |             pressedNode.current?.stopDrag();
 86 |             transformer?.nodes().forEach((node) => {
 87 |                 if (node.isDragging()) node.stopDrag();
 88 |             });
 89 |             if (transformer?.isDragging()) transformer.stopDrag();
 90 |             pressedNode.current = null;
 91 |         };
~~~

### Lines 92–107

Unmount or session changes release transient references. Dependencies refresh the handler for the new session.

~~~text
 92 |         return () => {
 93 |             interruptRef.current = null;
 94 |             pendingText.current = false;
 95 |             pressedNode.current = null;
 96 |             cancelErase();
 97 |         };
 98 |     }, [
 99 |         tool,
100 |         toolSession,
101 |         cancelMarquee,
102 |         cancelDrawing,
103 |         cancelErase,
104 |         interruptRef,
105 |         transformerRef,
106 |     ]);
107 |
~~~

### Lines 108–113

Konva already accounts for the container position. Convert the remaining Stage-relative screen point to world units exactly once.

~~~text
108 |     // Konva already subtracts the container offset. Undo only Stage translation and scale.
109 |     function getPointer() {
110 |         const screen = stageRef.current?.getPointerPosition();
111 |         return screen ? screenToWorld(screen, viewport) : null;
112 |     }
113 |
~~~

### Lines 114–131

Press with Pointer on empty space starts a marquee. Press on an unselected node prepares a normal drag. Shift defers toggling to click.

~~~text
114 |     function startInteraction(
115 |         target: Konva.Node,
116 |         shift = false,
117 |         touch = false
118 |     ) {
119 |         const point = getPointer();
120 |         if (!point) return;
121 |         if (tool === "Pointer") {
122 |             pressedNode.current = target;
123 |             if (target === stageRef.current) selection.start(point);
124 |             else if (
125 |                 !shift &&
126 |                 nodeRefs.current.has(target.id()) &&
127 |                 !ids.includes(target.id())
128 |             )
129 |                 selection.select(target.id());
130 |             return;
131 |         }
~~~

### Lines 132–141

Eraser starts a sweep. Text waits for release. Navigation and upload own their own input. Drawing tools start a new draft.

~~~text
132 |         if (tool === "Eraser") return eraser.start(point, touch);
133 |         if (tool === "Text") {
134 |             pendingText.current = true;
135 |             return;
136 |         }
137 |         if (tool === "Image" || tool === "Hand") return;
138 |         selection.clear();
139 |         drawing.startAt(point, shift);
140 |     }
141 |
~~~

### Lines 142–149

Each move updates only the active interaction. The Shift modifier can constrain a circle during the drag.

~~~text
142 |     function updateInteraction(shift = false) {
143 |         const point = getPointer();
144 |         if (!point) return;
145 |         if (tool === "Pointer") selection.update(point, viewport.scale);
146 |         else if (tool === "Eraser") eraser.move(point);
147 |         else drawing.updateAt(point, shift);
148 |     }
149 |
~~~

### Lines 150–162

Release finishes selection, opens text input, closes the erase stroke or validates the draft.

~~~text
150 |     function finishInteraction(shift = false) {
151 |         pressedNode.current = null;
152 |         const point = getPointer();
153 |         if (!point) return;
154 |         if (tool === "Pointer")
155 |             selection.finish(point, viewport.scale, nodeRefs.current);
156 |         else if (tool === "Text" && pendingText.current) {
157 |             pendingText.current = false;
158 |             onTextStart(point);
159 |         } else if (tool === "Eraser") eraser.finish(point);
160 |         else drawing.finishAt(point, shift);
161 |     }
162 |
~~~

### Lines 163–171

Derive the render list from saved objects plus a temporary preview. A single segment qualifies for endpoint editing.

~~~text
163 |     const editText = useCallback(
164 |         (shape: TextShape) => onTextStart({ x: shape.x, y: shape.y }, shape),
165 |         [onTextStart]
166 |     );
167 |     const renderedShapes = drawing.draft ? [...shapes, drawing.draft] : shapes;
168 |     const selected = shapes.filter((shape) => ids.includes(shape.id));
169 |     const single = selected.length === 1 ? selected[0] : undefined;
170 |     const segment =
171 |         single?.type === "line" || single?.type === "arrow" ? single : null;
~~~

### Lines 172–177

Hide selection controls during text or marquee work. Groups containing images or labels need proportional resizing.

~~~text
172 |     const showSelection =
173 |         tool === "Pointer" && !editingId && !selection.marquee;
174 |     const keepRatio = selected.some(
175 |         (shape) => shape.type === "image" || shape.type === "text"
176 |     );
177 |
~~~

### Lines 178–187

Wait for a measured size. Move and scale the Stage instead of rewriting all shape coordinates.

~~~text
178 |     if (!size.width || !size.height) return null;
179 |     return (
180 |         <Stage
181 |             ref={stageRef}
182 |             width={size.width}
183 |             height={size.height}
184 |             x={viewport.x}
185 |             y={viewport.y}
186 |             scaleX={viewport.scale}
187 |             scaleY={viewport.scale}
~~~

### Lines 188–204

Track segment drags and route mouse and touch to the same handlers. Touch prevents the browser from scrolling the page.

~~~text
188 |             onDragStart={(event) => {
189 |                 if (segment && event.target.id() === segment.id)
190 |                     setDraggingSegment(true);
191 |             }}
192 |             onDragEnd={() => setDraggingSegment(false)}
193 |             onMouseDown={(event) =>
194 |                 startInteraction(event.target, event.evt.shiftKey)
195 |             }
196 |             onMouseMove={(event) => updateInteraction(event.evt.shiftKey)}
197 |             onMouseUp={(event) => finishInteraction(event.evt.shiftKey)}
198 |             onTouchStart={(event) => {
199 |                 event.evt.preventDefault();
200 |                 startInteraction(event.target, false, true);
201 |             }}
202 |             onTouchMove={() => updateInteraction()}
203 |             onTouchEnd={() => finishInteraction()}
204 |         >
~~~

### Lines 205–211

Iterate in layer order. Skip the text node currently being edited so users see only one label.

~~~text
205 |             <Layer>
206 |                 {renderedShapes.map((shape) =>
207 |                     shape.id === editingId ? null : (
208 |                         <ShapeNode
209 |                             key={shape.id}
210 |                             shape={shape}
211 |                             tool={tool}
~~~

### Lines 212–230

Forward callbacks and widen the hit stroke at low zoom without thickening the visible stroke.

~~~text
212 |                             registerNode={registerNode}
213 |                             onSelect={selection.select}
214 |                             onDragEnd={handleDragEnd}
215 |
216 |                             onTextEdit={editText}
217 |                             hitWidth={
218 |                                 shape.type === "pencil" ||
219 |                                 shape.type === "arrow" ||
220 |                                 shape.type === "line"
221 |                                     ? Math.max(
222 |                                           shape.strokeWidth,
223 |                                           16 / viewport.scale
224 |                                       )
225 |                                     : undefined
226 |                             }
227 |                             onImageError={onImageError}
228 |                         />
229 |                     )
230 |                 )}
~~~

### Lines 231–243

The transient selection rectangle and endpoint handles are separate from the shape list.

~~~text
231 |                 {selection.marquee && (
232 |                     <SelectionMarquee
233 |                         box={selection.marquee}
234 |                         scale={viewport.scale}
235 |                     />
236 |                 )}
237 |                 {showSelection && segment && !draggingSegment && (
238 |                     <EndpointHandles
239 |                         shape={segment}
240 |                         scale={viewport.scale}
241 |                         setShapes={setShapes}
242 |                     />
243 |                 )}
~~~

### Lines 244–259

The Transformer handles ordinary selections and groups. Rotation and flipping are disabled. Corner anchors enforce proportional edits where needed.

~~~text
244 |                 {showSelection && !segment && selected.length > 0 && (
245 |                     <Transformer
246 |                         ref={transformerRef}
247 |                         rotateEnabled={false}
248 |                         flipEnabled={false}
249 |                         onTransformEnd={handleTransformEnd}
250 |                         keepRatio={keepRatio}
251 |                         enabledAnchors={
252 |                             keepRatio
253 |                                 ? [
254 |                                       "top-left",
255 |                                       "top-right",
256 |                                       "bottom-left",
257 |                                       "bottom-right",
258 |                                   ]
259 |                                 : undefined
~~~

### Lines 260–279

Reject tiny screen boxes using a minimum converted from world units. A straight pencil stroke can be thinner than the usual minimum.

~~~text
260 |                         }
261 |                         boundBoxFunc={(oldBox, newBox) => {
262 |                             // A straight pencil stroke can be only 2px tall or wide.
263 |                             const minimumWorldSize =
264 |                                 single?.type === "pencil"
265 |                                     ? single.strokeWidth
266 |                                     : 4;
267 |                             // Transformer boxes are in absolute screen pixels.
268 |                             const minimum = minimumWorldSize * viewport.scale;
269 |                             return newBox.width < minimum ||
270 |                                 newBox.height < minimum
271 |                                 ? oldBox
272 |                                 : newBox;
273 |                         }}
274 |                     />
275 |                 )}
276 |             </Layer>
277 |         </Stage>
278 |     );
279 | }
~~~

[Study index](../README.md) · [Previous](05-types.md) · [Next](07-useDrawing.md)
