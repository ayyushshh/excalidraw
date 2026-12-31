# draw/hooks/useCanvasActions.ts

[Study index](../README.md) · [Previous](12-clipboard.md) · [Next](14-useKeyboardShortcuts.md) · [Open source](../../draw/hooks/useCanvasActions.ts)

### Lines 1–6

The hook needs React state for clipboard availability and a ref for the next paste distance. Type imports describe its collaborators.

~~~text
  1 | import { useRef, useState } from "react";
  2 | import { createShapeId, type Shape } from "../types";
  3 | import { cloneShapes, selectedShapes } from "../utils/clipboard";
  4 | import type { Selection } from "./useSelection";
  5 | import type { useHistory } from "./useHistory";
  6 |
~~~

### Lines 7–12

History owns the scene. Selection owns IDs. The page supplies the camera scale and a callback for cancelling other tools.

~~~text
  7 | export function useCanvasActions(
  8 |     history: ReturnType<typeof useHistory>,
  9 |     selection: Selection,
 10 |     scale: number,
 11 |     activatePointer: () => void
 12 | ) {
~~~

### Line 13

An empty clipboard disables Paste. Saving the array in state updates the button after Copy.

~~~text
 13 |     const [clipboard, setClipboard] = useState<Shape[]>([]);
~~~

### Line 14

Updating a ref changes the next offset without rendering an extra frame.

~~~text
 14 |     const pasteCount = useRef(0);
~~~

### Lines 15–16

Resolve IDs in drawing order so every command receives the same ordered group.

~~~text
 15 |     const selected = selectedShapes(history.shapes, selection.ids);
 16 |
~~~

### Lines 17–18

Copy holds the current immutable objects. A later edit replaces an object, so the saved version stays unchanged.

~~~text
 17 |     function copy() {
 18 |         setClipboard(selected);
~~~

### Lines 19–21

Reset the counter so the first paste of this selection is one step away.

~~~text
 19 |         pasteCount.current = 0;
 20 |     }
 21 |
~~~

### Lines 22–23

Both paste and duplicate use insert. Source says what to copy and step says how far to move.

~~~text
 22 |     function insert(source: Shape[], step: number) {
 23 |         // Generate IDs outside React updaters, which can be replayed in Strict Mode.
~~~

### Line 24

Divide 20 screen pixels by zoom. Allocate a fresh ID for each copy before dispatching the pure state updater.

~~~text
 24 |         const copies = cloneShapes(source, (20 * step) / scale, createShapeId);
~~~

### Line 25

Interrupt any active gesture, clear old controls and switch to Pointer.

~~~text
 25 |         activatePointer();
~~~

### Line 26

One spread appends all new shapes above existing layers. The reducer records the group as a single edit.

~~~text
 26 |         history.setShapes((current) => [...current, ...copies]);
~~~

### Lines 27–29

Select only the fresh IDs. A subsequent drag leaves the originals in place.

~~~text
 27 |         selection.setIds(copies.map((shape) => shape.id));
 28 |     }
 29 |
~~~

### Lines 30–32

A missing command is represented by null. The same check controls both HTML disabled state and shortcut availability.

~~~text
 30 |     return {
 31 |         undo: history.canUndo
 32 |             ? () => {
~~~

### Lines 33–36

Clear the previous selection before restoring an older snapshot. That snapshot may lack these IDs.

~~~text
 33 |                   activatePointer();
 34 |                   history.undo();
 35 |               }
 36 |             : null,
~~~

### Lines 37–42

Redo follows the same UI path and takes the next drawing from the future stack.

~~~text
 37 |         redo: history.canRedo
 38 |             ? () => {
 39 |                   activatePointer();
 40 |                   history.redo();
 41 |               }
 42 |             : null,
~~~

### Lines 43–44

Copy requires a selection. Paste only requires clipboard data, so it still works after deleting the originals.

~~~text
 43 |         copy: selected.length ? copy : null,
 44 |         paste: clipboard.length
~~~

### Lines 45–46

Pre-increment chooses steps 1, 2, 3 for successive pastes.

~~~text
 45 |             ? () => insert(clipboard, ++pasteCount.current)
 46 |             : null,
~~~

### Lines 47–50

Duplicate always starts one step from the current selection. It preserves the clipboard and the paste count.

~~~text
 47 |         duplicate: selected.length ? () => insert(selected, 1) : null,
 48 |     };
 49 | }
 50 |
~~~

### Line 51

ReturnType keeps the keyboard and button contracts in sync with this hook.

~~~text
 51 | export type CanvasActions = ReturnType<typeof useCanvasActions>;
~~~

[Study index](../README.md) · [Previous](12-clipboard.md) · [Next](14-useKeyboardShortcuts.md)
