# draw/components/Toolbar.tsx

[Study index](../README.md) · [Previous](23-ZoomControls.md) · [Next](25-useShapeStyle.md) · [Open source](../../draw/components/Toolbar.tsx)

### Lines 1–16

The icon imports include an alias for Image to avoid confusion with the browser image constructor.

~~~text
  1 | import {
  2 |     Circle,
  3 |     Diamond,
  4 |     Eraser,
  5 |     Hand,
  6 |     MousePointer2,
  7 |     Image as ImageIcon,
  8 |     Minus,
  9 |     MoveRight,
 10 |     Pencil,
 11 |     RectangleHorizontal,
 12 |     Type,
 13 |     type LucideIcon,
 14 | } from "lucide-react";
 15 | import type { Tool } from "../types";
 16 |
~~~

### Lines 17–30

A typed list pairs each Tool with one icon. Array order controls toolbar order.

~~~text
 17 | const tools: [Tool, LucideIcon][] = [
 18 |     ["Pointer", MousePointer2],
 19 |     ["Hand", Hand],
 20 |     ["Rectangle", RectangleHorizontal],
 21 |     ["Circle", Circle],
 22 |     ["Diamond", Diamond],
 23 |     ["Arrow", MoveRight],
 24 |     ["Line", Minus],
 25 |     ["Pencil", Pencil],
 26 |     ["Text", Type],
 27 |     ["Image", ImageIcon],
 28 |     ["Eraser", Eraser],
 29 | ];
 30 |
~~~

### Lines 31–39

The page supplies the active tool, normal choice handler and special image chooser.

~~~text
 31 | export default function Toolbar({
 32 |     tool,
 33 |     selectTool,
 34 |     handleImageTool,
 35 | }: {
 36 |     tool: Tool;
 37 |     selectTool: (tool: Tool) => void;
 38 |     handleImageTool: () => void;
 39 | }) {
~~~

### Lines 40–61

Map the list to accessible buttons. The pressed state drives CSS feedback. Image opens the chooser while ordinary tools call selectTool.

~~~text
 40 |     return (
 41 |         <nav aria-label="Drawing tools" className="surface tools">
 42 |             {tools.map(([name, Icon]) => (
 43 |                 <button
 44 |                     key={name}
 45 |                     type="button"
 46 |                     title={name}
 47 |                     aria-label={name}
 48 |                     aria-pressed={tool === name}
 49 |                     onClick={() =>
 50 |                         name === "Image" ? handleImageTool() : selectTool(name)
 51 |                     }
 52 |                 >
 53 |                     <Icon size={17} strokeWidth={1.8} />
 54 |                     <span className="tool-tip" aria-hidden="true">
 55 |                         {name}
 56 |                     </span>
 57 |                 </button>
 58 |             ))}
 59 |         </nav>
 60 |     );
 61 | }
~~~

[Study index](../README.md) · [Previous](23-ZoomControls.md) · [Next](25-useShapeStyle.md)
