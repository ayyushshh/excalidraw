# draw/hooks/useHistory.ts

[Study index](../README.md) · [Previous](10-history.md) · [Next](12-clipboard.md) · [Open source](../../draw/hooks/useHistory.ts)

### Lines 1–4

React supplies the reducer, an event lifecycle, a mutable reference and a stable callback. The history rules live in a separate utility.

~~~text
  1 | import { useCallback, useEffect, useReducer, useRef } from "react";
  2 | import type { SetShapes, Shape } from "../types";
  3 | import { historyReducer, initialHistory } from "../utils/history";
  4 |
~~~

### Lines 5–9

The hook receives the validated room drawing. Seed present directly to leave both undo stacks empty on refresh. Loading a room never creates an edit.

~~~text
  5 | export function useHistory(initialShapes: Shape[]) {
  6 |     const [state, dispatch] = useReducer(historyReducer, {
  7 |         ...initialHistory,
  8 |         present: initialShapes,
  9 |     });
~~~

### Lines 10–11

The current gesture is a unique symbol. Null means independent edits should each receive their own step.

~~~text
 10 |     const gesture = useRef<symbol | null>(null);
 11 |
~~~

### Lines 12–13

Register release listeners once on the window. This also covers a pointer released outside the Stage.

~~~text
 12 |     useEffect(() => {
 13 |         // A release outside the canvas must also end the edit.
~~~

### Lines 14–16

Ending a gesture clears the ref. It does not dispatch anything, so an empty click costs no history.

~~~text
 14 |         function end() {
 15 |             gesture.current = null;
 16 |         }
~~~

### Lines 17–20

Mouse and touch release end normal input. Cancellation and lost focus cover interrupted input.

~~~text
 17 |         window.addEventListener("touchend", end);
 18 |         window.addEventListener("mouseup", end);
 19 |         window.addEventListener("pointercancel", end);
 20 |         window.addEventListener("blur", end);
~~~

### Lines 21–28

React calls this cleanup on unmount. Remove the exact same function from every event source.

~~~text
 21 |         return () => {
 22 |             window.removeEventListener("touchend", end);
 23 |             window.removeEventListener("mouseup", end);
 24 |             window.removeEventListener("pointercancel", end);
 25 |             window.removeEventListener("blur", end);
 26 |         };
 27 |     }, []);
 28 |
~~~

### Line 29

The public setter has React’s usual shape setter signature. Existing eraser, style and transform hooks can keep using it.

~~~text
 29 |     const setShapes = useCallback<SetShapes>((update) => {
~~~

### Lines 30–32

Capture the gesture value at dispatch time. The reducer never depends on the future contents of a ref.

~~~text
 30 |         dispatch({ type: "edit", update, gesture: gesture.current });
 31 |     }, []);
 32 |
~~~

### Lines 33–35

Expose only the current shapes to rendering. Past and future are internal bookkeeping.

~~~text
 33 |     return {
 34 |         shapes: state.present,
 35 |         setShapes,
~~~

### Line 36

The page calls beginGesture during pointer capture, before the slider or Stage receives the event.

~~~text
 36 |         beginGesture: () => {
~~~

### Lines 37–38

Each new symbol compares unequal to every earlier gesture even if the same tool is reused.

~~~text
 37 |             gesture.current = Symbol();
 38 |         },
~~~

### Lines 39–40

Stack lengths decide whether the corresponding buttons are available.

~~~text
 39 |         canUndo: state.past.length > 0,
 40 |         canRedo: state.future.length > 0,
~~~

### Lines 41–44

Undo and redo send intent only. The reducer calculates the actual array changes.

~~~text
 41 |         undo: () => dispatch({ type: "undo" }),
 42 |         redo: () => dispatch({ type: "redo" }),
 43 |     };
 44 | }
~~~

[Study index](../README.md) · [Previous](10-history.md) · [Next](12-clipboard.md)
