# Canvas selection and editing

See the [complete source index](README.md) and [editing commands](HISTORY.md) for the current module layout.

## Recommended study order

1. Start with `types.ts`, `utils/geometry.ts` and `utils/selection.test.mjs`. Follow the numbers in an endpoint test before looking at mouse events.
2. Read `hooks/useSelection.ts`, then follow its calls in `DrawingCanvas.tsx`. Look at `components/SelectionOverlay.tsx` to see what gets drawn during the gesture.
3. Read `ShapeNode.tsx` and `hooks/useShapeTransform.ts` together. Track a selected node from registration through drag end.
4. Follow the selected IDs into `hooks/useKeyboardShortcuts.ts`, `hooks/useEraser.ts` and `hooks/useShapeStyle.ts`. Compare `utils/shapeStyles.ts` with the two properties components.
5. Finish with `hooks/useDrawing.ts` and the canvas page. Trace a successful drawing, an empty text submission and a successful image placement. Compare `canvas.css` and `components/TextEditor.tsx` with the text renderer in `ShapeNode.tsx`.

## Trace a gesture

### Select and move two shapes

Pointer down on empty space clears the selection and remembers the world position. Movement must reach four screen pixels before the translucent rectangle appears. The viewport scale keeps that threshold consistent. Taking the smaller X and Y as the upper-left corner and using positive dimensions makes every drag direction equivalent.

On release, the hook asks each registered shape for its Konva client rectangle relative to the Stage. This accounts for its rendered geometry and stroke while removing the camera transform. All four edges must fit, including equality. A partially covered stroke stays unselected. The temporary rectangle disappears. Navigation takes priority and can cancel the gesture.

The page holds one selection hook. It stores IDs so editing a shape never leaves a second copy of its geometry in selection state. Shift-click toggles membership. Clicking an unselected shape normally replaces the selection.

One Transformer attaches to the selected nodes. Konva moves them together. At the end of a group drag, only one node needs to trigger the save. The hook captures all positions and scales, resets temporary scales to one and updates the shapes in one immutable pass. This prevents applying a resize twice. Groups containing images or text use proportional corner resizing.

For example, dragging a pencil by 20 units changes its origin and keeps the same point offsets. Resizing it by factors of 2 horizontally and 3 vertically changes an offset of (4, 5) to (8, 15). Each shape keeps its ID and remains independently editable.

### Edit a property or delete the selection

The properties panel uses the intersection of supported fields. A rectangle and a pencil share stroke properties. A mixed value means the shapes disagree. Changing that control uses the existing style updater on each selected shape and leaves other fields alone.

The keyboard hook registers a listener and removes it on cleanup. It skips text editing, editable controls and input composition. Backspace and Delete only suppress the browser action when deleting selected shapes. Escape clears selection and cancels an active marquee. The eraser also removes stale IDs. The Transformer follows the current selection.

### Create a shape

For Pencil, pointer down starts a draft at the world origin of the stroke with a local point of (0, 0). Movement appends offsets to a ref and publishes array copies for the preview. Release validates the result, clears the draft and sends a visible stroke to the same completion callback used by the other drawing tools. A click without a stroke leaves Pencil active.

The page's `completeShape` saves the shape, advances the tool session and returns to Pointer. New nonempty text and successfully placed images use the same path. Images remain selected for immediate adjustment. Editing existing text updates the original shape. Pointer, Hand and Eraser stay active across gestures.

### Edit text or an arrow

The page requests both text weights from the browser font loader before mounting the editor. The shared handwritten stack starts with locally hosted [Caveat](https://github.com/google/fonts/tree/main/ofl/caveat) and includes fallbacks if loading fails. Konva and the autofocus textarea use the same font settings. Explicit font choices and interface fonts remain separate. The existing viewport conversion places the HTML editor over the canvas text.

A selected line has two endpoint circles. An arrow also has a lavender [middle handle](ROOMS-AND-ARROWS.md) for bending the shaft. Dragging a white endpoint supplies a world position to the same endpoint helper for both shapes. Only the chosen end changes. The arrowhead follows the end point and invalid lengths are rejected. Dragging the body moves both ends. Handle sizes compensate for zoom. Neither the circles nor the marquee enter the shape registry or saved drawing.

## Repeat the checks

Run these commands from `apps/excali-frontend` with the workspace dependencies installed.

```sh
pnpm exec tsc --noEmit --incremental false
pnpm exec eslint .
node --test draw/utils/*.test.mjs
pnpm exec next build
```

For a browser check, draw two differently colored shapes, surround them from each corner, change their shared stroke and resize them together. Shift-click one out and press Delete. Only the remaining selected shape should disappear. Then zoom and pan, reverse an arrow by dragging its end past its start, and confirm that Backspace inside the text editor deletes one character.
