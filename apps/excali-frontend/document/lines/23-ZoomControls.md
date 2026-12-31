# draw/components/ZoomControls.tsx

[Study index](../README.md) · [Previous](22-useViewport.md) · [Next](24-Toolbar.md) · [Open source](../../draw/components/ZoomControls.tsx)

### Lines 1–9

The button group receives camera commands and imports the same limits as zoomAt.

~~~text
  1 | import { Minus, Plus, Scan } from "lucide-react";
  2 | import { MIN_SCALE, MAX_SCALE } from "../utils/coordinates";
  3 |
  4 | type Props = {
  5 |     scale: number;
  6 |     zoom: (factor: number | null) => void;
  7 |     reset: () => void;
  8 | };
  9 |
~~~

### Lines 10–18

The development offset leaves room for the Next indicator. Prevent a mouse press from taking focus away from the editor.

~~~text
 10 | export default function ZoomControls({ scale, zoom, reset }: Props) {
 11 |     return (
 12 |         <div
 13 |             role="group"
 14 |             aria-label="Canvas zoom"
 15 |             onMouseDown={(event) => event.preventDefault()}
 16 |             style={{ left: process.env.NODE_ENV === "development" ? 72 : 20 }}
 17 |             className="surface zoom-controls"
 18 |         >
~~~

### Lines 19–27

The minus button divides scale by 1.2 and disables at the minimum.

~~~text
 19 |             <button
 20 |                 type="button"
 21 |                 aria-label="Zoom out"
 22 |                 title="Zoom out"
 23 |                 disabled={scale <= MIN_SCALE}
 24 |                 onClick={() => zoom(1 / 1.2)}
 25 |             >
 26 |                 <Minus size={16} />
 27 |             </button>
~~~

### Lines 28–35

The percentage calls zoom with null to restore 100 percent around the center.

~~~text
 28 |             <button
 29 |                 type="button"
 30 |                 title="Reset zoom to 100%"
 31 |                 className="w-16 text-sm font-medium tabular-nums"
 32 |                 onClick={() => zoom(null)}
 33 |             >
 34 |                 {Math.round(scale * 100)}%
 35 |             </button>
~~~

### Lines 36–56

Plus multiplies by 1.2. The separate reset command also removes translation.

~~~text
 36 |             <button
 37 |                 type="button"
 38 |                 aria-label="Zoom in"
 39 |                 title="Zoom in"
 40 |                 disabled={scale >= MAX_SCALE}
 41 |                 onClick={() => zoom(1.2)}
 42 |             >
 43 |                 <Plus size={16} />
 44 |             </button>
 45 |             <span className="divider" />
 46 |             <button
 47 |                 type="button"
 48 |                 title="Reset viewport"
 49 |                 aria-label="Reset viewport"
 50 |                 onClick={reset}
 51 |             >
 52 |                 <Scan size={16} />
 53 |             </button>
 54 |         </div>
 55 |     );
 56 | }
~~~

[Study index](../README.md) · [Previous](22-useViewport.md) · [Next](24-Toolbar.md)
