# draw/hooks/useRoomDrawing.ts

[Study index](../README.md) · [Previous](33-roomStorage.md) · [Open source](../../draw/hooks/useRoomDrawing.ts)

### Lines 1–5

Compose the storage adapter and history hook. React owns the timing and status of saves.

~~~text
  1 | import { useCallback, useEffect, useRef, useState } from "react";
  2 | import type { Shape } from "../types";
  3 | import { readRoom, saveRoom } from "../utils/roomStorage";
  4 | import { useHistory } from "./useHistory";
  5 |
~~~

### Lines 6–12

Server rendering has no browser storage. On the client, read this room before constructing history.

~~~text
  6 | function load(roomId: string) {
  7 |     try {
  8 |         const shapes =
  9 |             typeof window === "undefined"
 10 |                 ? []
 11 |                 : readRoom(window.localStorage, roomId);
 12 |         return { shapes, error: null };
~~~

### Lines 13–21

If reading, parsing or validation fails, return an empty session with a warning. The save effect checks this flag before writing.

~~~text
 13 |     } catch {
 14 |         // Never overwrite a saved drawing we couldn't read.
 15 |         return {
 16 |             shapes: [],
 17 |             error: "Could not load this room. Autosave is paused to protect the saved drawing.",
 18 |         };
 19 |     }
 20 | }
 21 |
~~~

### Lines 22–25

A keyed editor gets a fresh initializer per room. Pass the restored array directly to history.

~~~text
 22 | export function useRoomDrawing(roomId: string) {
 23 |     // The page keys the editor by room. Restore once, before tracking edits.
 24 |     const [initial] = useState(() => load(roomId));
 25 |     const history = useHistory(initial.shapes);
~~~

### Lines 26–29

State exposes errors in the UI. Refs remember the last saved array and newest pending array without triggering extra renders.

~~~text
 26 |     const [saveError, setSaveError] = useState<string | null>(null);
 27 |     const lastSaved = useRef<Shape[] | null>(initial.shapes);
 28 |     const pending = useRef<Shape[] | null>(null);
 29 |
~~~

### Lines 30–33

flush reads the newest pending snapshot. A null ref means there is nothing to write. An empty array is a real change.

~~~text
 30 |     const flush = useCallback(() => {
 31 |         const shapes = pending.current;
 32 |         if (!shapes) return;
 33 |         try {
~~~

### Lines 34–37

Write synchronously, remember the successful snapshot and clear pending data and earlier errors.

~~~text
 34 |             saveRoom(window.localStorage, roomId, shapes);
 35 |             lastSaved.current = shapes;
 36 |             pending.current = null;
 37 |             setSaveError(null);
~~~

### Lines 38–45

A blocked or full storage area leaves a warning and a pending snapshot. A later edit can retry.

~~~text
 38 |         } catch {
 39 |             lastSaved.current = null;
 40 |             setSaveError(
 41 |                 "Changes are not saved. Check browser storage or remove large images."
 42 |             );
 43 |         }
 44 |     }, [roomId]);
 45 |
~~~

### Lines 46–53

Flush on pagehide and on unmount. Remove the event listener so a closed room cannot save into another.

~~~text
 46 |     useEffect(() => {
 47 |         window.addEventListener("pagehide", flush);
 48 |         return () => {
 49 |             window.removeEventListener("pagehide", flush);
 50 |             flush();
 51 |         };
 52 |     }, [flush]);
 53 |
~~~

### Lines 54–58

Ignore unreadable rooms and unchanged array references. Returning to the saved state via Undo cancels pending work.

~~~text
 54 |     useEffect(() => {
 55 |         if (initial.error) return;
 56 |         pending.current =
 57 |             history.shapes === lastSaved.current ? null : history.shapes;
 58 |         if (!pending.current) return;
~~~

### Lines 59–63

After 250 milliseconds of inactivity write once. Cleanup cancels the prior timer when another frame arrives.

~~~text
 59 |         // Batch continuous handle, slider and eraser updates.
 60 |         const timer = window.setTimeout(flush, 250);
 61 |         return () => window.clearTimeout(timer);
 62 |     }, [history.shapes, initial, flush]);
 63 |
~~~

### Lines 64–65

Expose the existing history API and the current error to the page.

~~~text
 64 |     return { history, storageError: initial.error ?? saveError };
 65 | }
~~~

[Study index](../README.md) · [Previous](33-roomStorage.md)
