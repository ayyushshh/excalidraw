# Understanding the infinite canvas

Start in this directory. The page is one level above it under `app/canvas/[roomId]`.

```text
apps/excali-frontend/
├── app/canvas/[roomId]/page.tsx
└── draw/
    ├── types.ts
    ├── DrawingCanvas.tsx
    ├── ShapeNode.tsx
    ├── components/
    │   ├── Toolbar.tsx
    │   ├── ZoomControls.tsx
    │   └── TextEditor.tsx
    ├── hooks/
    │   ├── useCanvasSize.ts
    │   ├── useDrawing.ts
    │   ├── useEraser.ts
    │   ├── useShapeTransform.ts
    │   └── useViewport.ts
    └── utils/
        ├── coordinates.ts
        ├── coordinates.test.mjs
        └── geometry.ts
```

## Recommended reading order

| Step | File | What to look for and why it lives here |
| --- | --- | --- |
| 1 | `types.ts` | Shared tool and shape unions, points, state setters and ID generation. Hand and Pointer have different roles. All saved geometry uses world units. |
| 2 | `utils/coordinates.ts` | Pure functions describe the entire view transform. The canvas, DOM editor and upload code need the same math. |
| 3 | `utils/coordinates.test.mjs` | Executable examples of round trips, pan, zoom limits, pinch and centering. |
| 4 | `app/canvas/[roomId]/page.tsx` | Owns shapes, selection, tool sessions, text input and file loading. Calls the size and viewport hooks once so the Stage and HTML controls share the same view. |
| 5 | `DrawingCanvas.tsx` | Connects Stage events, Layer, draft, saved nodes and Transformer. Follow getPointer and the three interaction handlers to see which hook receives an event. |
| 6 | `hooks/useDrawing.ts` | The original startAt, updateAt, finishAt and updateDraft now share a module with the active drawing ref, Pencil samples and cancellation. Only this hook owns the draft. |
| 7 | `utils/geometry.ts` | normalizeBox, createDraft and isDrawableShape handle pure geometry and validity. Pencil accumulation stays in useDrawing because it changes a ref. |
| 8 | `ShapeNode.tsx` | Renders a shape, registers its node and forwards select, drag and edit events. Memoization lets unchanged shapes skip React renders during panning. |
| 9 | `hooks/useShapeTransform.ts` | registerNode, selection synchronization, handleDragEnd and handleTransformEnd translate Konva changes into immutable state updates. The node map is also used for erasing. |
| 10 | `hooks/useEraser.ts` | Owns the previous sample, eraseSegment, whole-object deletion and selection cleanup. This keeps hit testing out of drawing logic. |
| 11 | `hooks/useCanvasSize.ts` | The original measurement effect, ResizeObserver and resize listener track the visible container independently of zoom. |
| 12 | `hooks/useViewport.ts` | Owns position, scale, cursor, wheel and drag gestures, pinch transitions and cleanup. Navigation has no shapes setter. |
| 13 | `components/Toolbar.tsx` | ToolButton and the button layout moved out of the page. selectTool still lives in the page so it can commit text and start a new session. |
| 14 | `components/ZoomControls.tsx` | Displays the percentage and invokes zoom or reset. The hook chooses the anchor. Development spacing leaves room for the Next.js badge. |
| 15 | `components/TextEditor.tsx` | The HTML textarea handles focus, Enter, Escape, multiline editing and visual alignment. The page commits the text. |

## Trace one stroke

1. Choose Pencil. The toolbar calls selectTool. The page clears selection and increments toolSession, even when choosing Pencil again.
2. Navigation gets first chance at a gesture during browser event capture. For ordinary drawing the event reaches Konva. Mouse down or a single touch calls startInteraction. getPointer converts the Stage pointer to world coordinates.
3. startAt creates a unique ID and saves the origin and a fresh sample array in drawingRef. updateDraft records the first offset (0, 0). The draft appears in the same Layer as saved shapes.
4. Each move calls updateAt. For Pencil, subtract the starting point and append the X and Y offsets unless they repeat the last pair. A copied array goes into React state. For a rectangle or another geometric shape, createDraft recomputes geometry from the start and current point. Shift constrains a circle.
5. Release calls finishAt with the final position. isDrawableShape rejects empty strokes and undersized geometry. A valid shape is appended once through a functional state update. cancel clears the temporary ref and preview. A loop ending at its origin remains valid because intermediate samples are retained.
6. A tool change or new session discards the old draft. Navigation calls the canvas cleanup callback through interruptRef before moving the view. It also stops pending text creation, erasing, dragging and transformation. A canceled stroke never reaches saved shapes.

## Three coordinate spaces

- **Client** coordinates start at the browser viewport's upper-left. For a wheel or touch event, subtract the canvas container's left and top.
- **Screen** coordinates start at the visible Stage's upper-left, in CSS pixels. Konva getPointerPosition already provides this offset correction.
- **World** coordinates are the persistent locations in the drawing. They can be negative. The Stage is always the size of the visible container.

For each axis, let **t** be the Stage translation in screen pixels and **s** its scale. Apply the same scale on both axes.

```text
screen = world × s + t
world  = (screen − t) / s
```

Suppose the Stage is at (100, −40), scale is 2 and the pointer is at (300, 160). The world point is (100, 100). To zoom to 3, first clamp the requested scale to [0.1, 5]. Solve for the translation that maps that same world point to the pointer.

```text
new translation = pointer − world × new scale
                = (300, 160) − (100, 100) × 3
                = (0, −140)
```

Check by projecting (100, 100) back to the screen. It is still at (300, 160). For a pinch, use the previous midpoint to find the world point and the new midpoint to place it. The ratio of finger distances changes the scale. This also pans if both fingers move together.

## Navigation and coexistence with drawing

- Ordinary wheel and trackpad deltas subtract from the translation. Shift routes scrolling horizontally. Ctrl or Cmd plus wheel uses pointer-centered zoom, including trackpads that send pinch as Ctrl-wheel.
- Hand, Space plus left drag and middle drag add the pointer movement in pixels to the Stage position. A 40-pixel drag moves everything by 40 screen pixels at every scale. Space leaves the selected tool intact and is ignored in editable fields.
- Zoom buttons use the container center. The percentage restores scale 1 while preserving the world point at the center. Reset viewport restores (0, 0) at scale 1.
- Touch navigation takes precedence when a second finger arrives. After a pinch, lift all fingers before drawing again. A touch eraser waits for movement or release before deleting. An already completed erasure cannot be rolled back.
- Window mouseup and blur prevent stuck gestures. An AbortController removes the listeners on cleanup. Temporary gesture positions stay local to the listener effect. React owns the persistent viewport.

## Why the other tools still line up

**Selection and resizing.** The Stage transform applies to the Layer. Konva nodes expose parent-local positions, which here are world positions. Dragging changes a Pencil origin without changing offsets. Resizing multiplies alternating offsets by the local X and Y scales, then stores the result with the node scale reset to 1. Lines and arrows use their endpoint differences. Transformer bounding boxes are absolute, so the minimum world size is multiplied by the view scale.

**Erasing.** The eraser projects the world endpoints back to screen pixels and samples at most four pixels apart. Konva intersections and node client rectangles take screen coordinates. The ellipse equation takes world coordinates, so six pixels of padding become 6 / scale world units. The line, arrow and Pencil hit widths use 16 / scale with the visible stroke as a lower bound. A set of hit IDs removes whole shapes and clears a deleted selection. The original all-intersections approach can become expensive with many overlapping or long strokes.

**Text.** The overlay and Stage share an origin. Project the text origin with worldToScreen and apply the viewport scale to the textarea around its upper-left corner. Editing hides the original node to avoid double rendering. The saved font size stays in world units. Zoom controls preserve editor focus.

**Images.** File validation, decoding and errors stay in the page. Decoding may finish after navigation. A ref tracks the latest visible center in world units. Subtract half the image's world width and height to get its upper-left corner. Existing images never move in world space when navigating.

## Verification

From `apps/excali-frontend`, with the project's Node 24 environment and installed dependencies, run

```sh
pnpm exec tsc --noEmit --incremental false
pnpm lint
node --test draw/utils/coordinates.test.mjs
```

The coordinate suite uses Node's built-in runner. Node may print a module-type warning when loading TypeScript directly. No additional test dependency is required.

During implementation, TypeScript passed and ESLint reported one existing unused Image import in the unrelated home page. Six coordinate tests passed. Browser checks covered the six drawing tools, Hand, scrolling on both axes, zoom controls and limits, Pencil selection, drag, resize and erase, text editing while zooming, and an uploaded local SVG. Temporary handler simulations covered modifier-wheel zoom, Shift scrolling, Space and middle dragging, touch transitions, cancellation, blur and listener cleanup. Those simulations are separate from the checked-in math tests.

For a device check, start a Pencil stroke, put down a second finger and move both fingers apart. The draft should disappear. Lift one finger and move the remaining one. No new stroke should appear until a fresh touch. Try a physical trackpad pinch over a shape and check that its point under the pointer stays still. These hardware gestures were not tested directly.

## Refreshing a room

[Autosave](ROOMS-AND-ARROWS.md) retains world geometry including arrow bends. The camera starts at its default translation and scale on refresh.
