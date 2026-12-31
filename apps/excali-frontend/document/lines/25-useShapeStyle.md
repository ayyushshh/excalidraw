# draw/hooks/useShapeStyle.ts

[Study index](../README.md) · [Previous](24-Toolbar.md) · [Next](26-shapeStyles.md) · [Open source](../../draw/hooks/useShapeStyle.ts)

### Lines 1–14

The hook combines pure style utilities with local overrides. Only applicable drawing tools have a shape kind.

~~~text
  1 | import { useState } from "react";
  2 | import type { Shape, Style, Tool, SetShapes } from "../types";
  3 | import {
  4 |     applyStyle,
  5 |     capabilities,
  6 |     defaultStyle,
  7 |     reorder,
  8 |     selectionStyles,
  9 |     toolKinds,
 10 |     type Kind,
 11 |     type LayerMove,
 12 |     type Theme,
 13 | } from "../utils/shapeStyles";
 14 |
~~~

### Lines 15–22

Inputs distinguish the active tool, theme, committed drawing and selected IDs.

~~~text
 15 | export function useShapeStyle(
 16 |     tool: Tool,
 17 |     theme: Theme,
 18 |     shapes: Shape[],
 19 |     ids: string[],
 20 |     setShapes: SetShapes
 21 | ) {
 22 |     // Store only deliberate overrides so untouched tools follow the active theme.
~~~

### Lines 23–25

Remember explicit choices separately for each kind so untouched defaults can follow theme changes.

~~~text
 23 |     const [defaults, setDefaults] = useState<
 24 |         Partial<Record<Kind, Partial<Style>>>
 25 |     >({});
~~~

### Lines 26–28

Resolve the objects in layer order. Only a single selection has a meaningful layer index.

~~~text
 26 |     const idSet = new Set(ids);
 27 |     const selected = shapes.filter((shape) => idSet.has(shape.id));
 28 |     const index = selected.length === 1 ? shapes.indexOf(selected[0]) : -1;
~~~

### Lines 29–34

Determine the kind and common values. If nothing is selected, merge overrides onto the theme defaults.

~~~text
 29 |     const kind = selected[0]?.type ?? toolKinds[tool];
 30 |     const summary = selectionStyles(selected);
 31 |     const style = summary.first ?? {
 32 |         ...defaultStyle(theme),
 33 |         ...(kind ? defaults[kind] : {}),
 34 |     };
~~~

### Lines 35–40

Show the intersection of capabilities when selected, or the full set for the next tool.

~~~text
 35 |     const keys = selected.length
 36 |         ? summary.keys
 37 |         : kind
 38 |           ? capabilities[kind]
 39 |           : [];
 40 |
~~~

### Lines 41–43

The generic key constrains its value type. Ignore fields that do not apply.

~~~text
 41 |     function change<K extends keyof Style>(key: K, value: Style[K]) {
 42 |         if (!kind || !keys.includes(key)) return;
 43 |         const patch = { [key]: value };
~~~

### Lines 44–49

Map all selected IDs through the same applyStyle helper. Unselected shapes keep their object identity.

~~~text
 44 |         if (selected.length) {
 45 |             setShapes((current) =>
 46 |                 current.map((shape) =>
 47 |                     idSet.has(shape.id) ? applyStyle(shape, patch) : shape
 48 |                 )
 49 |             );
~~~

### Lines 50–57

Without a selection change future defaults only. This is outside document history.

~~~text
 50 |         } else {
 51 |             setDefaults((current) => ({
 52 |                 ...current,
 53 |                 [kind]: { ...current[kind], ...patch },
 54 |             }));
 55 |         }
 56 |     }
 57 |
~~~

### Lines 58–74

Reordering takes one selected ID and a layer command. Return values feed the panel and preview.

~~~text
 58 |     function move(move: LayerMove) {
 59 |         if (selected.length === 1)
 60 |             setShapes((current) => reorder(current, selected[0].id, move));
 61 |     }
 62 |     return {
 63 |         kind,
 64 |         style,
 65 |         keys,
 66 |         mixed: summary.mixed,
 67 |         selectedCount: selected.length,
 68 |         change,
 69 |         move,
 70 |         index,
 71 |         count: shapes.length,
 72 |     };
 73 | }
 74 | export type ShapeControls = ReturnType<typeof useShapeStyle>;
~~~

[Study index](../README.md) · [Previous](24-Toolbar.md) · [Next](26-shapeStyles.md)
