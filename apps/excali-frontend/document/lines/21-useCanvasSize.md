# draw/hooks/useCanvasSize.ts

[Study index](../README.md) · [Previous](20-coordinates.md) · [Next](22-useViewport.md) · [Open source](../../draw/hooks/useCanvasSize.ts)

### Lines 1–5

A ref stores the DOM element while width and height live in state. Initial zeros tell the Stage to wait.

~~~text
  1 | import { useRef, useState, useEffect } from "react";
  2 |
  3 | export function useCanvasSize() {
  4 |     const containerRef = useRef<HTMLDivElement>(null);
  5 |     const [size, setSize] = useState({ width: 0, height: 0 });
~~~

### Lines 6–9

Effects run after mount, when containerRef can identify the real element.

~~~text
  6 |     useEffect(() => {
  7 |         const container = containerRef.current;
  8 |         if (!container) return;
  9 |
~~~

### Lines 10–17

Read CSS dimensions and round fractional pixels before passing them to the Stage.

~~~text
 10 |         const measure = () => {
 11 |             const bounds = container.getBoundingClientRect();
 12 |             setSize({
 13 |                 width: Math.round(bounds.width),
 14 |                 height: Math.round(bounds.height),
 15 |             });
 16 |         };
 17 |
~~~

### Lines 18–22

Measure once, then observe layout changes and browser resizes.

~~~text
 18 |         measure();
 19 |         const observer = new ResizeObserver(measure);
 20 |         observer.observe(container);
 21 |         window.addEventListener("resize", measure);
 22 |
~~~

### Lines 23–30

Disconnect both event sources during cleanup. Return the ref and current size together.

~~~text
 23 |         return () => {
 24 |             observer.disconnect();
 25 |             window.removeEventListener("resize", measure);
 26 |         };
 27 |     }, []);
 28 |
 29 |     return { size, containerRef };
 30 | }
~~~

[Study index](../README.md) · [Previous](20-coordinates.md) · [Next](22-useViewport.md)
