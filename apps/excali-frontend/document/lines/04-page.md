# app/canvas/[roomId]/page.tsx

[Study index](../README.md) · [Previous](03-globals.md) · [Next](05-types.md) · [Open source](../../app/canvas/%5BroomId%5D/page.tsx)

### Lines 1–29

The client directive permits hooks, browser events and local state. Imports connect the controls and hooks without loading a Konva Stage on the server.

~~~text
  1 | "use client";
  2 |
  3 | import "@/draw/canvas.css";
  4 | import PropertiesPanel from "@/draw/components/properties/PropertiesPanel";
  5 | import ThemeToggle, { useTheme } from "@/draw/components/ThemeToggle";
  6 | import EditControls from "@/draw/components/EditControls";
  7 | import { useParams } from "next/navigation";
  8 | import { useRoomDrawing } from "@/draw/hooks/useRoomDrawing";
  9 | import { useCanvasActions } from "@/draw/hooks/useCanvasActions";
 10 | import { useSelection } from "@/draw/hooks/useSelection";
 11 | import { useKeyboardShortcuts } from "@/draw/hooks/useKeyboardShortcuts";
 12 | import { useShapeStyle } from "@/draw/hooks/useShapeStyle";
 13 | import { applyStyle } from "@/draw/utils/shapeStyles";
 14 | import dynamic from "next/dynamic";
 15 | import {
 16 |     useCallback,
 17 |     useEffect,
 18 |     useLayoutEffect,
 19 |     useRef,
 20 |     useState,
 21 | } from "react";
 22 | import { useCanvasSize } from "@/draw/hooks/useCanvasSize";
 23 | import { useViewport } from "@/draw/hooks/useViewport";
 24 | import { screenCenter, screenToWorld } from "@/draw/utils/coordinates";
 25 | import ZoomControls from "@/draw/components/ZoomControls";
 26 | import Toolbar from "@/draw/components/Toolbar";
 27 | import TextEditor, { type TextInput } from "@/draw/components/TextEditor";
 28 | import { createShapeId, type Point, type Shape, type Tool } from "@/draw/types";
 29 |
~~~

### Lines 30–35

dynamic with ssr disabled defers the canvas to a browser. Extract selects the text member of the Shape union.

~~~text
 30 | const DrawingCanvas = dynamic(() => import("@/draw/DrawingCanvas"), {
 31 |     ssr: false,
 32 | });
 33 |
 34 | type TextShape = Extract<Shape, { type: "text" }>;
 35 |
~~~

### Lines 36–40

Read roomId from the matched Next route. A different key remounts RoomEditor, isolating selection, clipboard, undo history and pending writes.

~~~text
 36 | export default function Page() {
 37 |     const { roomId } = useParams<{ roomId: string }>();
 38 |     return <RoomEditor key={roomId} roomId={roomId} />;
 39 | }
 40 |
~~~

### Lines 41–43

Pointer is the initial mode. A session number distinguishes two consecutive choices of the same tool.

~~~text
 41 | function RoomEditor({ roomId }: { roomId: string }) {
 42 |     const [tool, setTool] = useState<Tool>("Pointer");
 43 |     const [toolSession, setToolSession] = useState(0);
~~~

### Lines 44–49

The size hook measures the host element. The viewport hook returns camera state, zoom commands, cursor and a shared cancellation ref.

~~~text
 44 |     const { size, containerRef } = useCanvasSize();
 45 |     const { viewport, zoom, reset, interruptRef, cursor } = useViewport(
 46 |         containerRef,
 47 |         tool,
 48 |         toolSession
 49 |     );
~~~

### Lines 50–54

Image decoding can finish later. Updating the center ref in a layout effect lets the callback see the latest visible world center.

~~~text
 50 |     // File decoding is asynchronous. Use the visible center at completion.
 51 |     const imageCenter = useRef<Point>({ x: 0, y: 0 });
 52 |     useLayoutEffect(() => {
 53 |         imageCenter.current = screenToWorld(screenCenter(size), viewport);
 54 |     }, [size, viewport]);
~~~

### Lines 55–58

useRoomDrawing restores the saved shapes as the initial history scene. Its storageError is separate from upload errors.

~~~text
 55 |     const { history, storageError } = useRoomDrawing(roomId);
 56 |     const { shapes, setShapes } = history;
 57 |     const selection = useSelection();
 58 |     const { setIds } = selection;
~~~

### Lines 59–67

The theme and selected IDs determine the panel controls. The style result also supplies creation defaults.

~~~text
 59 |     const { theme, toggle } = useTheme();
 60 |     const controls = useShapeStyle(
 61 |         tool,
 62 |         theme,
 63 |         shapes,
 64 |         selection.ids,
 65 |         setShapes
 66 |     );
 67 |     const { style } = controls;
~~~

### Lines 68–81

Request both Caveat weights. allSettled also resolves after failure so a fallback font can render. Cleanup prevents late state changes after unmount.

~~~text
 68 |     // Load both weights before the editor or a Konva text node measures Caveat.
 69 |     const [fontReady, setFontReady] = useState(false);
 70 |     useEffect(() => {
 71 |         let active = true;
 72 |         Promise.allSettled([
 73 |             document.fonts.load('400 18px "Caveat"'),
 74 |             document.fonts.load('700 18px "Caveat"'),
 75 |         ]).then(() => {
 76 |             if (active) setFontReady(true); // Fall back to the system cursive stack on failure.
 77 |         });
 78 |         return () => {
 79 |             active = false;
 80 |         };
 81 |     }, []);
~~~

### Lines 82–89

React state makes the editor and error visible. Refs keep current input, DOM file chooser and outstanding I/O accessible to callbacks.

~~~text
 82 |     const [textInput, setTextInput] = useState<TextInput | null>(null);
 83 |
 84 |     const [errorMessage, setErrorMessage] = useState<string | null>(null);
 85 |     const imageInputRef = useRef<HTMLInputElement>(null);
 86 |     const textInputRef = useRef<TextInput | null>(null);
 87 |     const fileReaderRef = useRef<FileReader | null>(null);
 88 |     const pendingImageRef = useRef<HTMLImageElement | null>(null);
 89 |
~~~

### Lines 90–110

Cleanup detaches callbacks before aborting reads or dropping an image source. This protects a page that has already unmounted.

~~~text
 90 |     useEffect(
 91 |         () => () => {
 92 |             const reader = fileReaderRef.current;
 93 |             if (reader) {
 94 |                 reader.onload = null;
 95 |                 reader.onerror = null;
 96 |                 if (reader.readyState === FileReader.LOADING) {
 97 |                     reader.abort();
 98 |                 }
 99 |             }
100 |
101 |             const pendingImage = pendingImageRef.current;
102 |             if (pendingImage) {
103 |                 pendingImage.onload = null;
104 |                 pendingImage.onerror = null;
105 |                 pendingImage.src = "";
106 |             }
107 |         },
108 |         []
109 |     );
110 |
~~~

### Lines 111–115

Set the mutable reference immediately and schedule the visible text update. The identity check below relies on both.

~~~text
111 |     const setTextEditor = (next: TextInput | null) => {
112 |         textInputRef.current = next;
113 |         setTextInput(next);
114 |     };
115 |
~~~

### Lines 116–123

Append a completed shape once. An image stays selected for positioning. Increment the session and switch to Pointer.

~~~text
116 |     // Only a successful creation consumes a drawing tool.
117 |     function completeShape(shape: Shape) {
118 |         setShapes((current) => [...current, shape]);
119 |         setIds(shape.type === "image" ? [shape.id] : []);
120 |         setToolSession((current) => current + 1);
121 |         setTool("Pointer");
122 |     }
123 |
~~~

### Lines 124–131

Ignore stale or repeated saves. Close the editor and trim whitespace before deciding whether there is content.

~~~text
124 |     function finishTextEditing(input: TextInput | null) {
125 |         if (!input || textInputRef.current !== input) return;
126 |
127 |         textInputRef.current = null;
128 |         setTextInput(null);
129 |         const value = input.value.trim();
130 |
131 |         if (!value) return;
~~~

### Lines 132–141

An existing ID targets a map replacement. Spreading the object preserves its position, styling and identity.

~~~text
132 |         if (input.id) {
133 |             setShapes((current) =>
134 |                 current.map((shape) =>
135 |                     shape.id === input.id && shape.type === "text"
136 |                         ? { ...shape, text: value }
137 |                         : shape
138 |                 )
139 |             );
140 |             return;
141 |         }
~~~

### Lines 142–158

A new label gets a fresh ID, world position and text style. Passing it to completeShape uses the same history path as Pencil.

~~~text
142 |         completeShape(
143 |             applyStyle(
144 |                 {
145 |                     id: createShapeId(),
146 |                     type: "text",
147 |                     x: input.x,
148 |                     y: input.y,
149 |                     text: value,
150 |                     color: style.color,
151 |                     fontSize: style.fontSize,
152 |                     fontWeight: style.fontWeight,
153 |                 },
154 |                 style
155 |             )
156 |         );
157 |     }
158 |
~~~

### Lines 159–171

Double-click supplies an existing object. A new label starts empty. Both paths place the editor at a world point.

~~~text
159 |     const handleTextStart = useCallback(
160 |         (point: Point, shape?: TextShape) => {
161 |             setIds(shape ? [shape.id] : []);
162 |             setTextEditor({
163 |                 id: shape?.id,
164 |                 x: point.x,
165 |                 y: point.y,
166 |                 value: shape?.text ?? "",
167 |             });
168 |         },
169 |         [setIds]
170 |     );
171 |
~~~

### Lines 172–180

A tool change first commits outstanding text, then starts a fresh session and clears stale controls.

~~~text
172 |     const selectTool = (nextTool: Tool) => {
173 |         if (textInputRef.current) {
174 |             finishTextEditing(textInputRef.current);
175 |         }
176 |         setToolSession((current) => current + 1);
177 |         selection.clear();
178 |         setTool(nextTool);
179 |     };
180 |
~~~

### Lines 181–186

Commands share a callback that interrupts drafts and activates Pointer. The keyboard hook receives those same commands and the editor guard.

~~~text
181 |     const actions = useCanvasActions(history, selection, viewport.scale, () => {
182 |         interruptRef.current?.();
183 |         selectTool("Pointer");
184 |     });
185 |     useKeyboardShortcuts(selection, setShapes, textInput !== null, actions);
186 |
~~~

### Lines 187–191

Select Image and open the hidden file input from a user gesture.

~~~text
187 |     const handleImageTool = () => {
188 |         selectTool("Image");
189 |         imageInputRef.current?.click();
190 |     };
191 |
~~~

### Lines 192–203

Read the first File and clear the input so choosing the same file again still emits change. Reject unsupported MIME types.

~~~text
192 |     const handleImageFile = (event: React.ChangeEvent<HTMLInputElement>) => {
193 |         const file = event.target.files?.[0];
194 |         event.target.value = "";
195 |         if (!file) return;
196 |
197 |         setErrorMessage(null);
198 |
199 |         if (!file.type.startsWith("image/")) {
200 |             setErrorMessage("Choose a valid image file.");
201 |             return;
202 |         }
203 |
~~~

### Lines 204–220

FileReader turns local bytes into a data URL. Error paths clear references and report an error without inserting a shape.

~~~text
204 |         const reader = new FileReader();
205 |         fileReaderRef.current = reader;
206 |         reader.onerror = () => {
207 |             fileReaderRef.current = null;
208 |             reader.onload = null;
209 |             reader.onerror = null;
210 |             setErrorMessage("The image file could not be read.");
211 |         };
212 |         reader.onload = () => {
213 |             fileReaderRef.current = null;
214 |             reader.onload = null;
215 |             reader.onerror = null;
216 |             if (typeof reader.result !== "string") {
217 |                 setErrorMessage("The image file could not be read.");
218 |                 return;
219 |             }
220 |
~~~

### Lines 221–231

Decode in a browser Image before using its natural size. A failed decode leaves the drawing unchanged.

~~~text
221 |             const source = reader.result;
222 |             const image = new window.Image();
223 |             pendingImageRef.current = image;
224 |             image.onerror = () => {
225 |                 pendingImageRef.current = null;
226 |                 image.onload = null;
227 |                 image.onerror = null;
228 |                 setErrorMessage("The selected image could not be loaded.");
229 |             };
230 |             image.onload = () => {
231 |                 pendingImageRef.current = null;
~~~

### Lines 232–249

The smaller scale factor fits a 600 by 450 area without enlarging small images. Subtract half the dimensions to center the top-left origin.

~~~text
232 |                 const scale = Math.min(
233 |                     1,
234 |                     600 / image.naturalWidth,
235 |                     450 / image.naturalHeight
236 |                 );
237 |                 const width = image.naturalWidth * scale;
238 |                 const height = image.naturalHeight * scale;
239 |                 const shape: Shape = {
240 |                     id: createShapeId(),
241 |                     type: "image",
242 |                     x: imageCenter.current.x - width / 2,
243 |                     y: imageCenter.current.y - height / 2,
244 |                     width,
245 |                     height,
246 |                     src: source,
247 |                     opacity: 100,
248 |                 };
249 |
~~~

### Lines 250–258

A completed image enters history. The callbacks are detached and the source assignments initiate decoding and file reading.

~~~text
250 |                 completeShape(shape);
251 |                 image.onload = null;
252 |                 image.onerror = null;
253 |             };
254 |             image.src = source;
255 |         };
256 |         reader.readAsDataURL(file);
257 |     };
258 |
~~~

### Lines 259–268

Display image errors. A canvas press during editing commits the text and stops the same press starting a second action.

~~~text
259 |     const handleImageError = useCallback(() => {
260 |         setErrorMessage("An image on the canvas could not be loaded.");
261 |     }, []);
262 |
263 |     // Property controls can take focus without committing a half-written label.
264 |     function finishOnCanvas(event: React.SyntheticEvent) {
265 |         if (!textInputRef.current) return;
266 |         event.stopPropagation();
267 |         finishTextEditing(textInputRef.current);
268 |     }
~~~

### Lines 269–280

The outer capture handler marks the start of a potential history gesture before child controls run. The inner surface owns camera input.

~~~text
269 |     return (
270 |         <div
271 |             className="drawing-app"
272 |             onPointerDownCapture={history.beginGesture}
273 |             data-theme={theme}
274 |         >
275 |             <div
276 |                 ref={containerRef}
277 |                 onMouseDownCapture={finishOnCanvas}
278 |                 onTouchStartCapture={finishOnCanvas}
279 |                 className="absolute inset-0 touch-none"
280 |                 style={{ cursor }}
~~~

### Line 281

DrawingCanvas receives the current state and callbacks. This is the connection between Konva interactions and the reducer.

~~~text
281 |             >
~~~

### Lines 282–299

Wait for the fonts before mounting restored Konva text. The Stage receives the same setter used by history and autosave.

~~~text
282 |                 {fontReady && (
283 |                     <DrawingCanvas
284 |                         drawingStyle={style}
285 |                         size={size}
286 |                         viewport={viewport}
287 |                         interruptRef={interruptRef}
288 |                         editingId={textInput?.id}
289 |                         tool={tool}
290 |                         toolSession={toolSession}
291 |                         shapes={shapes}
292 |                         setShapes={setShapes}
293 |                         selection={selection}
294 |                         onComplete={completeShape}
295 |                         onTextStart={handleTextStart}
296 |                         onImageError={handleImageError}
297 |                     />
298 |                 )}
299 |             </div>
~~~

### Lines 300–312

The HTML controls are siblings of the Stage. The edit bar hides while typing. The file input is only opened by the toolbar.

~~~text
300 |             {!textInput && <EditControls actions={actions} />}
301 |             <ThemeToggle theme={theme} toggle={toggle} />
302 |             <PropertiesPanel controls={controls} theme={theme} />
303 |             <ZoomControls scale={viewport.scale} zoom={zoom} reset={reset} />
304 |
305 |             <input
306 |                 ref={imageInputRef}
307 |                 type="file"
308 |                 accept="image/*"
309 |                 className="hidden"
310 |                 onChange={handleImageFile}
311 |             />
312 |
~~~

### Lines 313–317

The tool strip dispatches choices. A conditional alert reports file failures on top of the drawing.

~~~text
313 |             <Toolbar
314 |                 tool={tool}
315 |                 selectTool={selectTool}
316 |                 handleImageTool={handleImageTool}
317 |             />
~~~

### Lines 318–331

If a file operation or storage access fails, show a visible alert. The font flag keeps browser-only errors out of server markup.

~~~text
318 |             {(errorMessage || (fontReady && storageError)) && (
319 |                 <div
320 |                     role="alert"
321 |                     className="
322 |                         absolute left-1/2 top-20 z-30
323 |                         -translate-x-1/2 rounded-lg
324 |                         border border-red-400/30 bg-red-950/90
325 |                         px-3 py-2 text-sm text-red-100
326 |                     "
327 |                 >
328 |                     {errorMessage ?? storageError}
329 |                 </div>
330 |             )}
331 |
~~~

### Lines 332–346

Mount the textarea only when an input exists and the fonts have settled. Cancelling drops temporary input.

~~~text
332 |             {textInput && fontReady && (
333 |                 <TextEditor
334 |                     style={style}
335 |                     viewport={viewport}
336 |                     textInput={textInput}
337 |                     setTextEditor={setTextEditor}
338 |                     finishTextEditing={finishTextEditing}
339 |                     onCancel={() => {
340 |                         setTextEditor(null);
341 |                     }}
342 |                 />
343 |             )}
344 |         </div>
345 |     );
346 | }
~~~

[Study index](../README.md) · [Previous](03-globals.md) · [Next](05-types.md)
