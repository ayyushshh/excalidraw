# Drawing frontend study guide

Start the HTTP service and frontend using the [product guide](PRODUCT.md). Sign in, then [create or join a room](DASHBOARD.md). The editor restores the room drawing from localStorage. The numbered chapters below are a snapshot of the drawing implementation before the product redesign. The editor component now lives at `components/editor/RoomEditor.tsx`.

## Where to begin

| Goal | Read first |
| --- | --- |
| Follow a room through refresh or bend a selected arrow | [Autosave and curved arrows](ROOMS-AND-ARROWS.md) |
| Understand undo, redo and copying with examples | [Editing commands and history](HISTORY.md) |
| Follow a press, drag, release and selection | [Drawing and selection](SELECTION.md) |
| Understand screen pixels, world coordinates and zoom | [Viewport](VIEWPORT.md) |
| Change colors, fonts, theme or properties | [Styling](STYLING.md) |

## Trace your first drawing

Choose Pencil, press at (100, 60), move to (110, 75), and release there at the initial zoom.

1. **Choose a tool.** Toolbar calls selectTool on the canvas page. The page starts a new tool session. A session is a counter that changes even when the same tool is chosen twice.
2. **Press.** DrawingCanvas routes the Stage event through getPointer and startInteraction. useDrawing.startAt captures the origin and style, creates one ID and records local point (0, 0).
3. **Move.** updateInteraction calls updateAt. updateDraft subtracts the origin to get (10, 15). The ref now contains [0, 0, 10, 15]. A separate copy drives the live preview. A ref remembers a value without scheduling a render. State schedules a render.
4. **Release.** finishAt ignores the repeated sample, validates the path and calls completeShape. The page updates the saved array, ends the tool session and switches to Pointer. The preview disappears.
5. **Render.** The reducer supplies the current drawing to the page. DrawingCanvas maps it to ShapeNode instances. Konva draws a Line at (100, 60) using the local offsets. React keys and the node registry both use the saved ID.
6. **Edit.** Select the stroke and drag it. Konva supplies live movement. At release useShapeTransform commits the new origin. Undo restores the prior array, leaving the camera untouched.

## Who owns each value

| Value | Owner | Reason |
| --- | --- | --- |
| Saved shapes and earlier scenes | useHistory | One timeline receives every committed shape change. |
| Selected IDs and marquee | useSelection | Selection follows IDs even when a style update replaces objects. |
| Tool, session, image loading and pending label | Canvas page | Several HTML controls and the Stage share these values. |
| Active draft and pencil samples | useDrawing | A canceled preview never becomes a saved shape. |
| Stage and registered nodes | DrawingCanvas and useShapeTransform | Mutable browser objects are separate from saved data. |
| Clipboard and paste count | useCanvasActions | Copy survives deselection, deletion and history navigation. |
| Camera and surface size | useViewport and useCanvasSize | HTML and canvas use the same camera. |
| Tool defaults and selected style | useShapeStyle | A preset change affects future drawings. A selected shape edit enters history. |

## Numbered source walkthroughs

Each chapter reproduces the numbered source lines from this version and explains related statements together. Use **Open source** for the working file. The numbers are a snapshot and can drift after future edits. For autosave start with chapters 33 and 34, then 4 and 11. For curved arrows follow chapters 18, 8, 29 and 9.

1. [`app/layout.tsx`](lines/01-layout.md)
2. [`app/page.tsx`](lines/02-page.md)
3. [`app/globals.css`](lines/03-globals.md)
4. [`app/canvas/[roomId]/page.tsx`](lines/04-page.md)
5. [`draw/types.ts`](lines/05-types.md)
6. [`draw/DrawingCanvas.tsx`](lines/06-DrawingCanvas.md)
7. [`draw/hooks/useDrawing.ts`](lines/07-useDrawing.md)
8. [`draw/utils/geometry.ts`](lines/08-geometry.md)
9. [`draw/ShapeNode.tsx`](lines/09-ShapeNode.md)
10. [`draw/utils/history.ts`](lines/10-history.md)
11. [`draw/hooks/useHistory.ts`](lines/11-useHistory.md)
12. [`draw/utils/clipboard.ts`](lines/12-clipboard.md)
13. [`draw/hooks/useCanvasActions.ts`](lines/13-useCanvasActions.md)
14. [`draw/hooks/useKeyboardShortcuts.ts`](lines/14-useKeyboardShortcuts.md)
15. [`draw/components/EditControls.tsx`](lines/15-EditControls.md)
16. [`draw/hooks/useSelection.ts`](lines/16-useSelection.md)
17. [`draw/hooks/useShapeTransform.ts`](lines/17-useShapeTransform.md)
18. [`draw/components/SelectionOverlay.tsx`](lines/18-SelectionOverlay.md)
19. [`draw/hooks/useEraser.ts`](lines/19-useEraser.md)
20. [`draw/utils/coordinates.ts`](lines/20-coordinates.md)
21. [`draw/hooks/useCanvasSize.ts`](lines/21-useCanvasSize.md)
22. [`draw/hooks/useViewport.ts`](lines/22-useViewport.md)
23. [`draw/components/ZoomControls.tsx`](lines/23-ZoomControls.md)
24. [`draw/components/Toolbar.tsx`](lines/24-Toolbar.md)
25. [`draw/hooks/useShapeStyle.ts`](lines/25-useShapeStyle.md)
26. [`draw/utils/shapeStyles.ts`](lines/26-shapeStyles.md)
27. [`draw/components/properties/PropertiesPanel.tsx`](lines/27-PropertiesPanel.md)
28. [`draw/components/properties/Controls.tsx`](lines/28-Controls.md)
29. [`draw/utils/outline.ts`](lines/29-outline.md)
30. [`draw/components/TextEditor.tsx`](lines/30-TextEditor.md)
31. [`draw/components/ThemeToggle.tsx`](lines/31-ThemeToggle.md)
32. [`draw/canvas.css`](lines/32-canvas.md)
33. [`draw/utils/roomStorage.ts`](lines/33-roomStorage.md)
34. [`draw/hooks/useRoomDrawing.ts`](lines/34-useRoomDrawing.md)

## Run the checks

From the frontend directory, use the following commands with the workspace dependencies installed. The existing Next font setup may need network access for Geist during the build.

~~~sh
pnpm exec tsc --noEmit --incremental false
pnpm exec eslint .
node --test draw/utils/*.test.mjs
pnpm exec next build
~~~

The [coordinate tests](../draw/utils/coordinates.test.mjs) show the camera arithmetic. The [selection tests](../draw/utils/selection.test.mjs) exercise transformations and bounds. The [styling tests](../draw/utils/shapeStyles.test.mjs) cover compatibility, rendering and order. The [history tests](../draw/utils/history.test.mjs) cover reversible edits and independent copies.

The [room and arrow tests](../draw/utils/roomsAndArrows.test.mjs) exercise saved scenes and curve geometry.
