# draw/components/TextEditor.tsx

[Study index](../README.md) · [Previous](29-outline.md) · [Next](31-ThemeToggle.md) · [Open source](../../draw/components/TextEditor.tsx)

### Lines 1–11

Import shared font measurement and world conversion. TextInput has an optional ID distinguishing creation from editing.

~~~text
  1 | import type { Style } from "../types";
  2 | import { textLayout, opacityOf } from "../utils/shapeStyles";
  3 | import { worldToScreen, type Viewport } from "../utils/coordinates";
  4 |
  5 | export type TextInput = {
  6 |     id?: string;
  7 |     x: number;
  8 |     y: number;
  9 |     value: string;
 10 | };
 11 |
~~~

### Lines 12–26

The page owns the input and supplies callbacks. The editor has no second copy of the text.

~~~text
 12 | export default function TextEditor({
 13 |     viewport,
 14 |     style,
 15 |     textInput,
 16 |     setTextEditor,
 17 |     finishTextEditing,
 18 |     onCancel,
 19 | }: {
 20 |     viewport: Viewport;
 21 |     style: Style;
 22 |     textInput: TextInput;
 23 |     setTextEditor: (input: TextInput) => void;
 24 |     finishTextEditing: (input: TextInput) => void;
 25 |     onCancel: () => void;
 26 | }) {
~~~

### Lines 27–29

Compute world dimensions and project its origin into screen pixels.

~~~text
 27 |     const layout = textLayout(textInput.value, style);
 28 |     const screen = worldToScreen(textInput, viewport);
 29 |     return (
~~~

### Lines 30–40

Focus immediately, count explicit newlines, disable wrapping and send each keystroke up with the other fields intact.

~~~text
 30 |         <textarea
 31 |             autoFocus
 32 |             rows={textInput.value.split("\n").length}
 33 |             wrap="off"
 34 |             value={textInput.value}
 35 |             onChange={(event) =>
 36 |                 setTextEditor({
 37 |                     ...textInput,
 38 |                     value: event.target.value,
 39 |                 })
 40 |             }
~~~

### Lines 41–52

Enter commits except with Shift. Escape cancels. Ordinary editing keys keep their native behavior.

~~~text
 41 |             onKeyDown={(event) => {
 42 |                 if (event.key === "Enter" && !event.shiftKey) {
 43 |                     event.preventDefault();
 44 |                     finishTextEditing(textInput);
 45 |                 }
 46 |
 47 |                 if (event.key === "Escape") {
 48 |                     event.preventDefault();
 49 |                     onCancel();
 50 |                 }
 51 |             }}
 52 |
~~~

### Lines 53–64

Position from the projected point and scale around the top left. Matching font metrics keep the preview aligned.

~~~text
 53 |             style={{
 54 |                 position: "absolute",
 55 |                 left: screen.x,
 56 |                 top: screen.y,
 57 |                 transformOrigin: "top left",
 58 |                 transform: "scale(" + viewport.scale + ")",
 59 |                 fontFamily: layout.fontFamily,
 60 |                 fontWeight: layout.weight,
 61 |                 fontSize: style.fontSize,
 62 |                 width: layout.width,
 63 |                 textAlign: style.align,
 64 |                 color: style.color,
~~~

### Lines 65–79

Keep the input readable at low opacity and hide native resize and border styling. The accessible label replaces a visible placeholder.

~~~text
 65 |                 opacity: Math.max(0.2, opacityOf(style.opacity)),
 66 |                 lineHeight: 1,
 67 |                 overflow: "hidden",
 68 |                 whiteSpace: "pre",
 69 |             }}
 70 |             className="
 71 |                         z-20 resize-none
 72 |                         border-0
 73 |                         bg-transparent p-0
 74 |                         outline-none
 75 |                     "
 76 |             aria-label="Canvas text"
 77 |         />
 78 |     );
 79 | }
~~~

[Study index](../README.md) · [Previous](29-outline.md) · [Next](31-ThemeToggle.md)
