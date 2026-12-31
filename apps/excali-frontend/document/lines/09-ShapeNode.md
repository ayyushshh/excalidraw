# draw/ShapeNode.tsx

[Study index](../README.md) · [Previous](08-geometry.md) · [Next](10-history.md) · [Open source](../../draw/ShapeNode.tsx)

### Lines 1–23

React owns image load state and memoization. Konva supplies the actual primitives. Shared helpers resolve stroke, label and outline styles.

~~~text
  1 | "use client";
  2 | import { arrowPoints, outline } from "./utils/outline";
  3 | import {
  4 |     cornerRadius,
  5 |     opacityOf,
  6 |     strokeProps,
  7 |     styleOf,
  8 |     textLayout,
  9 | } from "./utils/shapeStyles";
 10 |
 11 | import { memo, useMemo, useCallback, useEffect, useState } from "react";
 12 | import Konva from "konva";
 13 | import {
 14 |     Arrow,
 15 |     Ellipse,
 16 |     Image as KonvaImage,
 17 |     Line,
 18 |     Rect,
 19 |     Shape as KonvaShape,
 20 |     Text,
 21 | } from "react-konva";
 22 | import type { Shape as DrawingShape, Tool } from "./types";
 23 |
~~~

### Lines 24–45

Props define registration and callbacks. Each rendered instance receives one discriminated shape.

~~~text
 24 | type Props = {
 25 |     hitWidth?: number;
 26 |     shape: DrawingShape;
 27 |     tool: Tool;
 28 |     registerNode: (id: string, node: Konva.Node | null) => void;
 29 |     onSelect: (id: string, shift?: boolean) => void;
 30 |     onDragEnd: (node: Konva.Node) => void;
 31 |     onTextEdit: (shape: Extract<DrawingShape, { type: "text" }>) => void;
 32 |     onImageError: (id: string) => void;
 33 | };
 34 |
 35 | function ShapeNode({
 36 |     hitWidth,
 37 |     shape,
 38 |     tool,
 39 |     registerNode,
 40 |     onSelect,
 41 |     onDragEnd,
 42 |
 43 |     onTextEdit,
 44 |     onImageError,
 45 | }: Props) {
~~~

### Lines 46–51

Keep decoded images local to the renderer and associate the Konva ref with the stable shape ID.

~~~text
 46 |     const [image, setImage] = useState<HTMLImageElement | null>(null);
 47 |     const nodeRef = useCallback(
 48 |         (node: Konva.Node | null) => registerNode(shape.id, node),
 49 |         [registerNode, shape.id]
 50 |     );
 51 |
~~~

### Lines 52–75

Only an image has a source. Start decoding when it changes, report errors and release callbacks during cleanup.

~~~text
 52 |     const src = shape.type === "image" ? shape.src : undefined;
 53 |     const id = shape.id;
 54 |     useEffect(() => {
 55 |         if (!src) return;
 56 |
 57 |         let isCurrent = true;
 58 |         const nextImage = new window.Image();
 59 |
 60 |         nextImage.onload = () => {
 61 |             if (isCurrent) setImage(nextImage);
 62 |         };
 63 |         nextImage.onerror = () => {
 64 |             if (isCurrent) onImageError(id);
 65 |         };
 66 |         nextImage.src = src;
 67 |
 68 |         return () => {
 69 |             isCurrent = false;
 70 |             nextImage.onload = null;
 71 |             nextImage.onerror = null;
 72 |             nextImage.src = "";
 73 |         };
 74 |     }, [src, id, onImageError]);
 75 |
~~~

### Lines 76–89

Mouse selection forwards Shift. Tap selects without a modifier. Drag end hands the live node to the transform hook.

~~~text
 76 |     const handleSelect = (event: Konva.KonvaEventObject<MouseEvent>) => {
 77 |         if (tool === "Pointer") {
 78 |             event.cancelBubble = true;
 79 |             onSelect(shape.id, event.evt.shiftKey);
 80 |         }
 81 |     };
 82 |     const handleTap = (event: Konva.KonvaEventObject<TouchEvent>) => {
 83 |         if (tool === "Pointer") {
 84 |             event.cancelBubble = true;
 85 |             onSelect(shape.id);
 86 |         }
 87 |     };
 88 |     const handleDragEnd = (event: Konva.KonvaEventObject<DragEvent>) =>
 89 |         onDragEnd(event.target);
~~~

### Lines 90–98

Double-click or double-tap on text opens the editor while Pointer is active.

~~~text
 90 |     const handleTextDoubleClick = (
 91 |         event: Konva.KonvaEventObject<MouseEvent>
 92 |     ) => {
 93 |         if (tool === "Pointer" && shape.type === "text") {
 94 |             event.cancelBubble = true;
 95 |             onTextEdit(shape);
 96 |         }
 97 |     };
 98 |
~~~

### Lines 99–108

Resolve defaults, corner radius and a memoized drawing function. Stroke props are shared by compatible primitives.

~~~text
 99 |     const style = styleOf(shape);
100 |     const radius =
101 |         shape.type === "diamond" || shape.type === "rect"
102 |             ? cornerRadius(style, shape.width, shape.height)
103 |             : 0;
104 |     const sceneFunc = useMemo(
105 |         () => outline(shape, radius, style.roughness),
106 |         [shape, radius, style.roughness]
107 |     );
108 |     const stroke = { ...strokeProps(style), sceneFunc };
~~~

### Lines 109–118

Common props include the ID, ref and Pointer-specific interaction behavior.

~~~text
109 |     const commonProps = {
110 |         opacity: opacityOf(style.opacity),
111 |         id: shape.id,
112 |         ref: nodeRef,
113 |         draggable: tool === "Pointer",
114 |         onClick: handleSelect,
115 |         onTap: handleTap,
116 |         onDragEnd: handleDragEnd,
117 |     };
118 |
~~~

### Lines 119–133

A rectangle uses its top-left corner, dimensions and chosen radius.

~~~text
119 |     if (shape.type === "rect") {
120 |         return (
121 |             <Rect
122 |                 {...commonProps}
123 |                 x={shape.x}
124 |                 y={shape.y}
125 |                 width={shape.width}
126 |                 height={shape.height}
127 |                 cornerRadius={radius}
128 |                 {...stroke}
129 |                 fill={style.fill}
130 |             />
131 |         );
132 |     }
133 |
~~~

### Lines 134–147

The circle tool stores the ellipse center. Divide its full width and height to get radii.

~~~text
134 |     if (shape.type === "circle") {
135 |         return (
136 |             <Ellipse
137 |                 {...commonProps}
138 |                 x={shape.x}
139 |                 y={shape.y}
140 |                 radiusX={shape.width / 2}
141 |                 radiusY={shape.height / 2}
142 |                 {...stroke}
143 |                 fill={style.fill}
144 |             />
145 |         );
146 |     }
147 |
~~~

### Lines 148–162

Anchor a line at its first endpoint. The second point is expressed relative to that origin.

~~~text
148 |     if (shape.type === "line") {
149 |         return (
150 |             <Line
151 |                 {...commonProps}
152 |                 x={shape.x1}
153 |                 y={shape.y1}
154 |                 points={[0, 0, shape.x2 - shape.x1, shape.y2 - shape.y1]}
155 |                 {...stroke}
156 |                 hitStrokeWidth={hitWidth}
157 |                 lineCap="round"
158 |                 lineJoin="round"
159 |             />
160 |         );
161 |     }
162 |
~~~

### Lines 163–181

arrowPoints supplies either two local endpoints or a sampled quadratic. The same Arrow node still handles drag, selection, hit width, stroke style and the head at the path end.

~~~text
163 |     if (shape.type === "arrow") {
164 |         return (
165 |             <Arrow
166 |                 {...commonProps}
167 |                 x={shape.x1}
168 |                 y={shape.y1}
169 |                 points={arrowPoints(shape)}
170 |                 {...stroke}
171 |                 fill={shape.color}
172 |
173 |                 pointerLength={14}
174 |                 pointerWidth={12}
175 |                 hitStrokeWidth={hitWidth}
176 |                 lineCap="round"
177 |                 lineJoin="round"
178 |             />
179 |         );
180 |     }
181 |
~~~

### Lines 182–194

The custom KonvaShape outline connects four diamond vertices inside its box.

~~~text
182 |     if (shape.type === "diamond") {
183 |         return (
184 |             <KonvaShape
185 |                 {...commonProps}
186 |                 {...stroke}
187 |                 x={shape.x}
188 |                 y={shape.y}
189 |                 width={shape.width}
190 |                 height={shape.height}
191 |                 fill={style.fill}
192 |             />
193 |         );
194 |     }
~~~

### Lines 195–217

Compute label width and font settings with the same helper as the HTML editor. Forward double-click editing.

~~~text
195 |     if (shape.type === "text") {
196 |         const layout = textLayout(shape.text, style);
197 |         return (
198 |             <Text
199 |                 {...commonProps}
200 |                 x={shape.x}
201 |                 y={shape.y}
202 |                 text={shape.text}
203 |                 fontSize={shape.fontSize}
204 |                 fontFamily={layout.fontFamily}
205 |                 width={layout.width}
206 |                 wrap="none"
207 |                 align={style.align}
208 |                 fontStyle={layout.weight}
209 |                 fill={shape.color}
210 |                 onDblClick={handleTextDoubleClick}
211 |                 onDblTap={() => {
212 |                     if (tool === "Pointer") onTextEdit(shape);
213 |                 }}
214 |             />
215 |         );
216 |     }
217 |
~~~

### Lines 218–230

Wait for decoded pixels before rendering an image with its saved world dimensions.

~~~text
218 |     if (shape.type === "image" && image) {
219 |         return (
220 |             <KonvaImage
221 |                 {...commonProps}
222 |                 image={image}
223 |                 x={shape.x}
224 |                 y={shape.y}
225 |                 width={shape.width}
226 |                 height={shape.height}
227 |             />
228 |         );
229 |     }
230 |
~~~

### Lines 231–245

A pencil uses the existing local points array, round joins and a wider invisible hit stroke.

~~~text
231 |     if (shape.type === "pencil") {
232 |         return (
233 |             <Line
234 |                 {...commonProps}
235 |                 x={shape.x}
236 |                 y={shape.y}
237 |                 points={shape.points}
238 |                 {...stroke}
239 |                 lineCap="round"
240 |                 lineJoin="round"
241 |                 hitStrokeWidth={hitWidth}
242 |             />
243 |         );
244 |     }
245 |
~~~

### Lines 246–249

A pending image can render nothing. Memoization reuses the component when props stay equal.

~~~text
246 |     return null;
247 | }
248 |
249 | export default memo(ShapeNode);
~~~

[Study index](../README.md) · [Previous](08-geometry.md) · [Next](10-history.md)
