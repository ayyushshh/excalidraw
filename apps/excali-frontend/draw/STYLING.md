# Shape styling and the canvas UI

Start here for customization. The [viewport guide](../README.md) covers world coordinates, input and navigation. Paths below are relative to `apps/excali-frontend`.

```text
app/canvas/[roomId]/page.tsx
draw/
├── STYLING.md
├── DrawingCanvas.tsx
├── ShapeNode.tsx
├── types.ts
├── canvas.css
├── components/
│   ├── TextEditor.tsx
│   ├── ThemeToggle.tsx
│   ├── Toolbar.tsx
│   ├── ZoomControls.tsx
│   └── properties/
│       ├── Controls.tsx
│       └── PropertiesPanel.tsx
├── hooks/
│   ├── useCanvasSize.ts
│   ├── useDrawing.ts
│   ├── useEraser.ts
│   ├── useShapeStyle.ts
│   ├── useShapeTransform.ts
│   └── useViewport.ts
└── utils/
    ├── coordinates.ts
    ├── coordinates.test.mjs
    ├── geometry.ts
    ├── outline.ts
    ├── shapeStyles.ts
    └── shapeStyles.test.mjs
```

## Study order and file responsibilities

| Order | File | Responsibility |
| --- | --- | --- |
| 1 | `types.ts` | Defines the complete Style model and smaller stroke, geometry, text and image types. Optional fields keep older objects valid. |
| 2 | `utils/shapeStyles.ts` | Contains defaults, presets, tool mapping, supported fields, style projection and application, dash patterns, opacity conversion, text measurement and layer order. |
| 3 | `utils/shapeStyles.test.mjs` | Demonstrates invariants with small examples, including compatibility and independent edits. |
| 4 | `hooks/useShapeStyle.ts` | Decides whether an input edits the selected shape or the defaults for a tool. Owns only the per-tool overrides. |
| 5 | `components/properties/Controls.tsx` | Provides a common color picker, typed option group and percentage slider. They receive values and call the supplied change callback. |
| 6 | `components/properties/PropertiesPanel.tsx` | Chooses controls by capability, supplies visual samples, handles collapse and groups text and layer actions. |
| 7 | `app/canvas/[roomId]/page.tsx` | Connects theme and controls to the existing shapes, selection, editor and file upload. Clicking the canvas finishes text without treating a panel click as a new drawing. |
| 8 | `DrawingCanvas.tsx` | Passes active style to the drawing hook. Only open paths use the enlarged hit width. |
| 9 | `hooks/useDrawing.ts` and `utils/geometry.ts` | Capture style once at pointer down, build geometry with required colors and widths, then copy supported settings into the preview and saved shape. Pencil retains its own relative points. |
| 10 | `ShapeNode.tsx` | Resolves old and new styles, applies shared Konva props and memoizes custom outlines. Image loading depends on the source and ID so changing opacity does not reload the file. |
| 11 | `utils/outline.ts` | Builds deterministic, local drawing commands for rough edges, ellipses, arrows and the custom diamond. |
| 12 | `components/TextEditor.tsx` | Uses the same text measurement, family, size, weight, color and alignment as the rendered node. Projects the origin into the viewport. |
| 13 | `components/ThemeToggle.tsx` and `canvas.css` | Read system and saved preferences, toggle the theme, and define scoped surface, border, text and interaction colors. The stylesheet also handles compact sizes and breakpoints. |
| 14 | `components/Toolbar.tsx` and `components/ZoomControls.tsx` | Render compact tools, separators, tooltips and zoom actions. All tools share the same button markup. |
| 15 | `hooks/useViewport.ts` | Leaves Space available to the property controls. Existing pan, pinch and zoom behavior remains in this hook. |

The sizing, erasing, transform and coordinate modules continue to work with the same node IDs and world positions. This guide covers the changes to the previous architecture.

## Follow a property change

Choose Rectangle and click Thick. The width option sends 5 to `change("strokeWidth", 5)`. The generic key determines the allowed TypeScript value. A second check uses the active kind's capability list. For example, text cannot receive a stroke width even though 5 is a valid width.

With no selection, the hook stores the override under `rect`. The next draw starts with the theme defaults plus that override. Both preview and release use the same captured style, so a partially drawn object cannot change appearance halfway through a gesture.

With a selection, the hook uses a functional update of the shapes array. It compares IDs, copies supported patch fields into the matching shape and returns every other reference unchanged. The panel reads from the selected shape on the next render. No second copy of the selected shape lives in the panel. Tool defaults remain unchanged.

The same allowlist prevents irrelevant fields from entering new objects. Images use opacity only. Closed geometry adds fill. Rectangles and diamonds add edges. Pencil uses the original freehand geometry plus color, width, stroke style and opacity. Text has its own typography and shares the color picker and slider.

## Rendering and selection

Opacity is stored as 0–100. `opacityOf` converts it to the 0–1 range at the rendering boundary. A zero-opacity shape stays registered and listening. Click its former location with Pointer and increase opacity to recover it. A transparent fill still gives a closed shape an interior hit region.

Layer order is the order of the shapes array. Index zero is furthest back. The four actions move the selected object to index zero, one position earlier, one position later, or the last index. Keys remain stable so Konva and React agree on object identity.

Architect uses the original Konva primitives and a custom diamond path. Artist and Cartoonist bend edges using increasingly large deterministic offsets. The shape ID seeds the offsets. Each outline is built in local coordinates, and the memoized function can be reused during viewport movement. The same Konva node owns the drawing, hit detection, drag and transform behavior. Very short edges deliberately have less wobble. Pencil already contains the user's own motion. Text and images have no geometric stroke to perturb. No Rough.js package is needed.

## Text, theme and layout

To try alignment, enter a short word and a longer second line with Shift+Enter. The HTML and Konva renderers use the same measured width with a minimum of eight font-size units. Enter commits, Escape discards the pending text and double-click reopens it. Property changes to existing shapes are immediate, so Escape does not revert formatting already applied. The active editor keeps at least 20% opacity so an otherwise invisible label can be edited. The saved node respects the full 0–100% range. Handwriting uses available system fonts and varies by device.

The theme preference uses the `canvas-theme` localStorage key. Without a saved preference the system color scheme supplies the default. A consistent server snapshot prevents a hydration mismatch. Changing themes updates CSS variables and untouched tool defaults. Stored shape colors and explicit overrides are preserved. A chosen white stroke may have low contrast on a light canvas. Use Pointer and change its color as needed.

The properties panel is a sibling of the Stage. It scrolls internally and can collapse to a single button. The toolbar uses 34px desktop buttons, larger coarse-pointer targets and horizontal scrolling on narrow screens. Zoom controls stay below the panel. The drawing session and per-tool overrides remain in memory. Only the theme persists across reloads.

## Check the implementation

From `apps/excali-frontend`, use Node 24 and the project's installed dependencies.

```sh
node --test draw/utils/*.test.mjs
pnpm exec tsc --noEmit --incremental false
pnpm lint
pnpm build
```

The build uses the project's existing Google-hosted Geist fonts and may require network access. The Node runner may print a module-type warning when loading TypeScript.

During implementation, 12 tests passed, TypeScript and the production build passed, and lint reported one existing unused import in `app/page.tsx`. Browser checks included independently styled overlapping rectangles, selection, drag, resize, ordering, opacity recovery, all geometric outlines, Pencil, erasing, text editing, an image opacity control, panning, zooming, theme persistence and a 390px layout. The native custom color dialog and physical touch input were not tested.
