# draw/hooks/useKeyboardShortcuts.ts

[Study index](../README.md) · [Previous](13-useCanvasActions.md) · [Next](15-EditControls.md) · [Open source](../../draw/hooks/useKeyboardShortcuts.ts)

### Lines 1–5

The hook consumes typed callbacks. useEffectEvent lets an installed listener see the newest selection and actions.

~~~text
  1 | import type { CanvasActions } from "./useCanvasActions";
  2 | import { useEffect, useEffectEvent } from "react";
  3 | import type { SetShapes } from "../types";
  4 | import type { Selection } from "./useSelection";
  5 |
~~~

### Line 6

The map pairs normalized key names with actual action names. TypeScript catches an unknown command.

~~~text
  6 | const shortcuts = new Map<string, keyof CanvasActions>([
~~~

### Lines 7–9

Z undoes. Shift+Z and Y are alternative redo routes.

~~~text
  7 |     ["z", "undo"],
  8 |     ["shift+z", "redo"],
  9 |     ["y", "redo"],
~~~

### Lines 10–14

C takes a snapshot, V pastes that snapshot and D uses the current selection instead.

~~~text
 10 |     ["c", "copy"],
 11 |     ["v", "paste"],
 12 |     ["d", "duplicate"],
 13 | ]);
 14 |
~~~

### Lines 15–20

The page passes selection, the history-backed setter, the editing flag and shared actions.

~~~text
 15 | export function useKeyboardShortcuts(
 16 |     selection: Selection,
 17 |     setShapes: SetShapes,
 18 |     editing: boolean,
 19 |     actions: CanvasActions
 20 | ) {
~~~

### Line 21

The handler sees the latest render without replacing the window listener on every pointer move.

~~~text
 21 |     const keyDown = useEffectEvent((event: KeyboardEvent) => {
~~~

### Line 22

Leave typing, handled events and IME composition alone.

~~~text
 22 |         if (editing || event.defaultPrevented || event.isComposing) return;
~~~

### Lines 23–32

Inspect the element that received the key. Editable descendants and common input roles must retain native editing shortcuts.

~~~text
 23 |         const target = event.target;
 24 |         if (
 25 |             target instanceof HTMLElement &&
 26 |             (target.isContentEditable ||
 27 |                 target.closest(
 28 |                     "input,textarea,select,[role=textbox],[role=combobox],[role=spinbutton]"
 29 |                 ))
 30 |         )
 31 |             return;
 32 |
~~~

### Line 33

Accept Control or Command. Exclude Alt combinations used by other keyboard layouts.

~~~text
 33 |         if ((event.ctrlKey || event.metaKey) && !event.altKey) {
~~~

### Line 34

Lowercase the key because Shift can turn z into Z.

~~~text
 34 |             const key = event.key.toLowerCase();
~~~

### Lines 35–37

Include Shift in the lookup so unrelated shortcuts such as Ctrl+Shift+V are left alone.

~~~text
 35 |             const command = shortcuts.get(
 36 |                 event.shiftKey ? "shift+" + key : key
 37 |             );
~~~

### Lines 38–39

Exit on unmapped combinations. A known command can still be disabled.

~~~text
 38 |             if (!command) return;
 39 |             const run = actions[command];
~~~

### Lines 40–41

Preserve native clipboard behavior if there is no canvas action. Reserve both history shortcuts at the ends of the stacks.

~~~text
 40 |             // Reserve undo/redo even at the ends of the canvas history.
 41 |             if (!run && command !== "undo" && command !== "redo") return;
~~~

### Line 42

Prevent the browser action only once the canvas handles this combination.

~~~text
 42 |             event.preventDefault();
~~~

### Lines 43–46

Holding a key may repeat undo or redo. Do not flood the canvas with repeated duplicates.

~~~text
 43 |             if (!event.repeat || command === "undo" || command === "redo")
 44 |                 run?.();
 45 |             return;
 46 |         }
~~~

### Lines 47–50

Escape clears IDs and any pending marquee.

~~~text
 47 |         if (event.key === "Escape") {
 48 |             selection.clear();
 49 |             return;
 50 |         }
~~~

### Lines 51–55

Deletion requires selected IDs and exactly one of the supported deletion keys.

~~~text
 51 |         if (
 52 |             !selection.ids.length ||
 53 |             (event.key !== "Delete" && event.key !== "Backspace")
 54 |         )
 55 |             return;
~~~

### Lines 56–60

Suppress browser navigation. Build a lookup set once and filter the array in one undoable update.

~~~text
 56 |         event.preventDefault();
 57 |         const deleted = new Set(selection.ids);
 58 |         setShapes((current) =>
 59 |             current.filter((shape) => !deleted.has(shape.id))
 60 |         );
~~~

### Lines 61–62

Detach selection from removed shapes.

~~~text
 61 |         selection.clear();
 62 |     });
~~~

### Lines 63–67

Register one listener and remove it when the page unmounts.

~~~text
 63 |     useEffect(() => {
 64 |         window.addEventListener("keydown", keyDown);
 65 |         return () => window.removeEventListener("keydown", keyDown);
 66 |     }, []);
 67 | }
~~~

[Study index](../README.md) · [Previous](13-useCanvasActions.md) · [Next](15-EditControls.md)
