# draw/utils/shapeStyles.ts

[Study index](../README.md) · [Previous](25-useShapeStyle.md) · [Next](27-PropertiesPanel.md) · [Open source](../../draw/utils/shapeStyles.ts)

### Lines 1–5

Theme and Kind are the two keys used to choose defaults and compatible controls.

~~~text
  1 | import type { Shape, Style, Tool } from "../types";
  2 |
  3 | export type Theme = "dark" | "light";
  4 | export type Kind = Shape["type"];
  5 |
~~~

### Lines 6–15

Map drawing tool names to stored shape discriminators. A partial record allows tools without property defaults.

~~~text
  6 | export const toolKinds: Partial<Record<Tool, Kind>> = {
  7 |     Rectangle: "rect",
  8 |     Circle: "circle",
  9 |     Diamond: "diamond",
 10 |     Line: "line",
 11 |     Arrow: "arrow",
 12 |     Pencil: "pencil",
 13 |     Text: "text",
 14 | };
 15 |
~~~

### Lines 16–23

Shared width, font-size and family values keep controls and rendering consistent.

~~~text
 16 | export const widths = [1, 2, 5] as const;
 17 | export const fontSizes = [14, 18, 26, 36] as const;
 18 | export const fonts = {
 19 |     handwritten: '"Caveat", "Segoe Print", "Comic Sans MS", cursive',
 20 |     sans: "Arial, sans-serif",
 21 |     mono: '"Courier New", monospace',
 22 | };
 23 |
~~~

### Lines 24–39

Return a full default style with a theme-dependent ink color.

~~~text
 24 | export function defaultStyle(theme: Theme): Style {
 25 |     return {
 26 |         color: theme === "dark" ? "#ffffff" : "#17171c",
 27 |         fill: "transparent",
 28 |         strokeWidth: 2,
 29 |         strokeStyle: "solid",
 30 |         roughness: "architect",
 31 |         edge: "rounded",
 32 |         opacity: 100,
 33 |         fontSize: 18,
 34 |         fontFamily: "handwritten",
 35 |         fontWeight: "normal",
 36 |         align: "left",
 37 |     };
 38 | }
 39 |
~~~

### Lines 40–44

Build field lists for strokes, geometry and polygons by extending the smaller lists.

~~~text
 40 | const strokeKeys = ["color", "strokeWidth", "strokeStyle", "opacity"] as const;
 41 | const geometricKeys = [...strokeKeys, "roughness"] as const;
 42 | const polygonKeys = [...geometricKeys, "fill", "edge"] as const;
 43 |
 44 | // The same allowlist drives the panel, creation and updates.
~~~

### Lines 45–55

Capabilities describe which keys belong to each shape. For example images only share opacity.

~~~text
 45 | export const capabilities: Record<Kind, readonly (keyof Style)[]> = {
 46 |     rect: polygonKeys,
 47 |     diamond: polygonKeys,
 48 |     circle: [...geometricKeys, "fill"],
 49 |     line: geometricKeys,
 50 |     arrow: geometricKeys,
 51 |     pencil: strokeKeys,
 52 |     text: ["color", "fontFamily", "fontSize", "fontWeight", "align", "opacity"],
 53 |     image: ["opacity"],
 54 | };
 55 |
~~~

### Lines 56–63

The generic helper transfers a field only if a value exists. This keeps missing optional fields from erasing defaults.

~~~text
 56 | function copyField<K extends keyof Style>(
 57 |     target: Partial<Style>,
 58 |     source: Partial<Style>,
 59 |     key: K
 60 | ) {
 61 |     if (source[key] !== undefined) target[key] = source[key];
 62 | }
 63 |
~~~

### Lines 64–71

Start from complete defaults and copy supported saved fields. Normalize legacy extra-bold to bold.

~~~text
 64 | export function styleOf(shape: Shape): Style {
 65 |     // Old drawings inherit only the fields they lack.
 66 |     const style = defaultStyle("dark");
 67 |     for (const key of capabilities[shape.type]) copyField(style, shape, key);
 68 |     if (style.fontWeight === "extra-bold") style.fontWeight = "bold";
 69 |     return style;
 70 | }
 71 |
~~~

### Lines 72–78

Filter the patch by the destination shape’s capabilities. Return a new object and preserve the original for history.

~~~text
 72 | export function applyStyle(shape: Shape, patch: Partial<Style>): Shape {
 73 |     const supported: Partial<Style> = {};
 74 |     for (const key of capabilities[shape.type])
 75 |         copyField(supported, patch, key);
 76 |     return { ...shape, ...supported };
 77 | }
 78 |
~~~

### Lines 79–86

Clamp percentages for Konva opacity. Calculate a bounded radius for rounded shapes.

~~~text
 79 | export function opacityOf(value = 100) {
 80 |     return Math.max(0, Math.min(100, value)) / 100;
 81 | }
 82 |
 83 | export function cornerRadius(style: Style, width: number, height: number) {
 84 |     return style.edge === "sharp" ? 0 : Math.min(12, width / 2, height / 2);
 85 | }
 86 |
~~~

### Lines 87–104

Derive the dash pattern and stroke settings from width and stroke style.

~~~text
 87 | export function strokeProps(style: Style) {
 88 |     const { strokeWidth: width, strokeStyle } = style;
 89 |     const dash =
 90 |         strokeStyle === "dashed"
 91 |             ? [width * 4 + 4, width * 2 + 3]
 92 |             : strokeStyle === "dotted"
 93 |               ? [0.1, width * 2 + 3]
 94 |               : [];
 95 |     return {
 96 |         stroke: style.color,
 97 |         strokeWidth: width,
 98 |         dash,
 99 |         lineCap: "round" as const,
100 |     };
101 | }
102 |
103 | // Measure the same text box for Konva and the HTML editor, including multiline text.
104 | let measureContext: CanvasRenderingContext2D | null = null;
~~~

### Lines 105–118

Resolve the font family and weight. Measure lines with a shared canvas context and keep a minimum editable width.

~~~text
105 | export function textLayout(value: string, style: Style) {
106 |     const fontFamily = fonts[style.fontFamily];
107 |     const weight = style.fontWeight === "normal" ? "normal" : "bold";
108 |     measureContext ??= document.createElement("canvas").getContext("2d");
109 |     let width = style.fontSize * 8;
110 |     if (measureContext) {
111 |         measureContext.font =
112 |             weight + " " + style.fontSize + "px " + fontFamily;
113 |         for (const line of value.split("\n"))
114 |             width = Math.max(width, measureContext.measureText(line).width + 3);
115 |     }
116 |     return { fontFamily, weight, width: Math.ceil(width) };
117 | }
118 |
~~~

### Lines 119–129

Locate the object and compute the target index for one-step or extreme layer moves.

~~~text
119 | export type LayerMove = "back" | "backward" | "forward" | "front";
120 | export function reorder(shapes: Shape[], id: string, move: LayerMove) {
121 |     const index = shapes.findIndex((shape) => shape.id === id);
122 |     if (index < 0) return shapes;
123 |     const last = shapes.length - 1;
124 |     const targets = {
125 |         back: 0,
126 |         backward: Math.max(0, index - 1),
127 |         forward: Math.min(last, index + 1),
128 |         front: last,
129 |     };
~~~

### Lines 130–137

Skip a boundary move. Otherwise splice a copied array to preserve older layer orders for Undo.

~~~text
130 |     if (index === targets[move]) return shapes;
131 |     const next = shapes.slice();
132 |     next.splice(index, 1);
133 |     next.splice(targets[move], 0, shapes[index]);
134 |     return next;
135 | }
136 |
137 | // A group exposes only keys supported by every member.
~~~

### Lines 138–144

Resolve all selected styles. Keep a field only if every selected kind supports it.

~~~text
138 | export function selectionStyles(selected: Shape[]) {
139 |     const styles = selected.map(styleOf);
140 |     const keys = selected.length
141 |         ? capabilities[selected[0].type].filter((key) =>
142 |               selected.every((shape) => capabilities[shape.type].includes(key))
143 |           )
144 |         : [];
~~~

### Lines 145–151

Compare each shared field with the first shape. The resulting Set tells the panel where to display Mixed.

~~~text
145 |     const mixed = new Set(
146 |         keys.filter((key) =>
147 |             styles.some((style) => style[key] !== styles[0][key])
148 |         )
149 |     );
150 |     return { keys, mixed, first: styles[0] };
151 | }
~~~

[Study index](../README.md) · [Previous](25-useShapeStyle.md) · [Next](27-PropertiesPanel.md)
