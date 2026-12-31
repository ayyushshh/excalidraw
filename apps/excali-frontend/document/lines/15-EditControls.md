# draw/components/EditControls.tsx

[Study index](../README.md) · [Previous](14-useKeyboardShortcuts.md) · [Next](16-useSelection.md) · [Open source](../../draw/components/EditControls.tsx)

### Lines 1–3

Import the five icons and the action contract. The type-only import disappears at runtime.

~~~text
  1 | import { Copy, CopyPlus, ClipboardPaste, Undo2, Redo2 } from "lucide-react";
  2 | import type { CanvasActions } from "../hooks/useCanvasActions";
  3 |
~~~

### Lines 4–11

Each tuple connects an action key, icon, readable label and shortcut. as const preserves literal keys.

~~~text
  4 | const commands = [
  5 |     ["undo", Undo2, "Undo", "Z"],
  6 |     ["redo", Redo2, "Redo", "Shift+Z"],
  7 |     ["copy", Copy, "Copy", "C"],
  8 |     ["paste", ClipboardPaste, "Paste", "V"],
  9 |     ["duplicate", CopyPlus, "Duplicate", "D"],
 10 | ] as const;
 11 |
~~~

### Lines 12–17

Render a named group for assistive technology. Map the tuples instead of repeating button markup.

~~~text
 12 | export default function EditControls({ actions }: { actions: CanvasActions }) {
 13 |     return (
 14 |         <div
 15 |             role="group"
 16 |             aria-label="Canvas edits"
 17 |             className="surface edit-controls"
~~~

### Lines 18–22

Use the key for React identity. The label names the button and the title shows both keyboard platforms.

~~~text
 18 |         >
 19 |             {commands.map(([key, Icon, label, shortcut]) => (
 20 |                 <button
 21 |                     key={key}
 22 |                     type="button"
~~~

### Lines 23–33

A null action disables its button. Otherwise onClick invokes the same function used by the shortcut.

~~~text
 23 |                     aria-label={label}
 24 |                     title={label + " (Ctrl/⌘+" + shortcut + ")"}
 25 |                     disabled={!actions[key]}
 26 |                     onClick={actions[key] ?? undefined}
 27 |                 >
 28 |                     <Icon size={16} />
 29 |                 </button>
 30 |             ))}
 31 |         </div>
 32 |     );
 33 | }
~~~

[Study index](../README.md) · [Previous](14-useKeyboardShortcuts.md) · [Next](16-useSelection.md)
