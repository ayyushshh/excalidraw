# draw/utils/history.ts

[Study index](../README.md) · [Previous](09-ShapeNode.md) · [Next](11-useHistory.md) · [Open source](../../draw/utils/history.ts)

### Lines 1–2

The reducer imports only types. It can run in a Node test without React, canvas or DOM APIs.

~~~text
  1 | import type { Shape, SetShapes } from "../types";
  2 |
~~~

### Line 3

HistoryState is the complete drawing timeline. Each inner Shape array describes one scene in paint order.

~~~text
  3 | export type HistoryState = {
~~~

### Line 4

The end of past is where Undo reads its next scene.

~~~text
  4 |     past: Shape[][];
~~~

### Line 5

present is the only array rendered as committed shapes.

~~~text
  5 |     present: Shape[];
~~~

### Line 6

The end of future is where Redo reads its next scene.

~~~text
  6 |     future: Shape[][];
~~~

### Lines 7–9

A symbol remembers which physical gesture produced the last change. Null marks a separate edit.

~~~text
  7 |     gesture: symbol | null;
  8 | };
  9 |
~~~

### Lines 10–16

Start with an empty scene and two empty stacks. An empty scene is still a valid snapshot.

~~~text
 10 | export const initialHistory: HistoryState = {
 11 |     past: [],
 12 |     present: [],
 13 |     future: [],
 14 |     gesture: null,
 15 | };
 16 |
~~~

### Line 17

The type field discriminates the three actions.

~~~text
 17 | type Action =
~~~

### Line 18

Parameters extracts the existing setter argument. It accepts either an array or a function of the latest shapes.

~~~text
 18 |     | { type: "edit"; update: Parameters<SetShapes>[0]; gesture: symbol | null }
~~~

### Lines 19–21

Undo and redo carry no shape payload. The reducer already owns the snapshots.

~~~text
 19 |     | { type: "undo" }
 20 |     | { type: "redo" };
 21 |
~~~

### Lines 22–24

Immutable edits let two snapshots safely share unchanged objects. The comparison checks one object at a time.

~~~text
 22 | // Shape updates are immutable. Unchanged objects, image URLs and paths can be shared.
 23 | function unchanged(a: Record<string, unknown>, b: Record<string, unknown>) {
 24 |     return (
~~~

### Line 25

A reference match is the common fast path.

~~~text
 25 |         a === b ||
~~~

### Lines 26–30

Equal key counts and shallow field equality also recognize a new object with unchanged values. A newly allocated points array counts as a change.

~~~text
 26 |         (Object.keys(a).length === Object.keys(b).length &&
 27 |             Object.entries(a).every(([key, value]) => Object.is(value, b[key])))
 28 |     );
 29 | }
 30 |
~~~

### Lines 31–34

A reducer receives the old state and a command and returns the next state. It never changes its arguments.

~~~text
 31 | export function historyReducer(
 32 |     state: HistoryState,
 33 |     action: Action
 34 | ): HistoryState {
~~~

### Line 35

Local names keep stack expressions short.

~~~text
 35 |     const { past, present, future } = state;
~~~

### Lines 36–37

Undo reads the last past scene with at(-1).

~~~text
 36 |     if (action.type === "undo") {
 37 |         const previous = past.at(-1);
~~~

### Line 38

If the stack is empty return the original state. An empty array is truthy, so undoing the first drawn shape still works.

~~~text
 38 |         if (!previous) return state;
~~~

### Line 39

Return a fresh state.

~~~text
 39 |         return {
~~~

### Line 40

slice omits the old top of past without mutating it.

~~~text
 40 |             past: past.slice(0, -1),
~~~

### Line 41

Replace the visible scene with that previous snapshot.

~~~text
 41 |             present: previous,
~~~

### Line 42

Save the scene just left on the end of future.

~~~text
 42 |             future: [...future, present],
~~~

### Lines 43–45

Clear the gesture marker so a later input starts fresh.

~~~text
 43 |             gesture: null,
 44 |         };
 45 |     }
~~~

### Lines 46–47

Redo reads the last future scene.

~~~text
 46 |     if (action.type === "redo") {
 47 |         const next = future.at(-1);
~~~

### Line 48

If nothing was undone, there is nothing to restore.

~~~text
 48 |         if (!next) return state;
~~~

### Line 49

Redo moves in the opposite direction.

~~~text
 49 |         return {
~~~

### Line 50

Preserve the current scene on past.

~~~text
 50 |             past: [...past, present],
~~~

### Line 51

Display the selected future snapshot.

~~~text
 51 |             present: next,
~~~

### Line 52

Remove the consumed snapshot from future.

~~~text
 52 |             future: future.slice(0, -1),
~~~

### Lines 53–55

Reset the gesture marker after replay.

~~~text
 53 |             gesture: null,
 54 |         };
 55 |     }
~~~

### Line 56

Both navigation branches returned. TypeScript now knows this action is an edit.

~~~text
 56 |     const { update, gesture } = action;
~~~

### Line 57

Call a functional update with the current scene or accept a direct array replacement.

~~~text
 57 |     const next = typeof update === "function" ? update(present) : update;
~~~

### Lines 58–59

Comparing lengths first avoids inspecting every shape for insertions or deletions.

~~~text
 58 |     if (
 59 |         next.length === present.length &&
~~~

### Lines 60–61

Check each object at the same index. Reordering layers therefore counts as an edit.

~~~text
 60 |         next.every((shape, i) => unchanged(shape, present[i]))
 61 |     )
~~~

### Lines 62–63

Ignore a no-op. This preserves the redo stack after an unchanged edit.

~~~text
 62 |         return state;
 63 |
~~~

### Lines 64–65

A non-null token matching the previous frame means the same drag is continuing.

~~~text
 64 |     // Only the first frame of an eraser swipe or handle drag saves the old drawing.
 65 |     const continuing = gesture !== null && gesture === state.gesture;
~~~

### Line 66

Construct the next immutable history state.

~~~text
 66 |     return {
~~~

### Line 67

Keep past during a continuous gesture. Otherwise save the pre-edit scene and retain the newest 100 entries.

~~~text
 67 |         past: continuing ? past : [...past, present].slice(-100),
~~~

### Line 68

Show the newest frame immediately even during a continuous gesture.

~~~text
 68 |         present: next,
~~~

### Line 69

A new real edit starts a different branch. The previously undone sequence no longer follows this scene.

~~~text
 69 |         future: [],
~~~

### Lines 70–72

Remember the token for the next frame.

~~~text
 70 |         gesture,
 71 |     };
 72 | }
~~~

[Study index](../README.md) · [Previous](09-ShapeNode.md) · [Next](11-useHistory.md)
