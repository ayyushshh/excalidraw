# draw/components/properties/PropertiesPanel.tsx

[Study index](../README.md) · [Previous](26-shapeStyles.md) · [Next](28-Controls.md) · [Open source](../../draw/components/properties/PropertiesPanel.tsx)

### Lines 1–26

Icons supply the visual choices. Shared controls and style helpers carry the actual values.

~~~text
  1 | import { useState } from "react";
  2 | import {
  3 |     AlignCenter,
  4 |     AlignLeft,
  5 |     AlignRight,
  6 |     ArrowDown,
  7 |     ArrowDownToLine,
  8 |     ArrowUp,
  9 |     ArrowUpToLine,
 10 |     Bold,
 11 |     ChevronLeft,
 12 |     SlidersHorizontal,
 13 |     Square,
 14 |     SquareRoundCorner,
 15 |     Type,
 16 | } from "lucide-react";
 17 | import type { ShapeControls } from "../../hooks/useShapeStyle";
 18 | import {
 19 |     fonts,
 20 |     fontSizes,
 21 |     widths,
 22 |     type Kind,
 23 |     type Theme,
 24 | } from "../../utils/shapeStyles";
 25 | import { ColorPicker, OpacitySlider, OptionGroup } from "./Controls";
 26 |
~~~

### Lines 27–37

A complete name table converts stored discriminators into readable panel headings.

~~~text
 27 | const names: Record<Kind, string> = {
 28 |     rect: "Rectangle",
 29 |     circle: "Circle",
 30 |     line: "Line",
 31 |     arrow: "Arrow",
 32 |     diamond: "Diamond",
 33 |     pencil: "Pencil",
 34 |     text: "Text",
 35 |     image: "Image",
 36 | };
 37 |
~~~

### Lines 38–65

sample builds stroke previews. curve renders a sample path for sloppiness choices.

~~~text
 38 | function sample(width: number, dash?: string) {
 39 |     return (
 40 |         <svg width="32" height="14" aria-hidden="true">
 41 |             <path
 42 |                 d="M3 7 H29"
 43 |                 stroke="currentColor"
 44 |                 strokeWidth={width}
 45 |                 strokeDasharray={dash}
 46 |                 strokeLinecap="round"
 47 |             />
 48 |         </svg>
 49 |     );
 50 | }
 51 |
 52 | function curve(d: string) {
 53 |     return (
 54 |         <svg width="34" height="20" aria-hidden="true">
 55 |             <path
 56 |                 d={d}
 57 |                 stroke="currentColor"
 58 |                 strokeWidth="1.7"
 59 |                 strokeLinecap="round"
 60 |                 fill="none"
 61 |             />
 62 |         </svg>
 63 |     );
 64 | }
 65 |
~~~

### Lines 66–126

TextProperties groups font family, size, weight and alignment. Every choice delegates to the same style change operation.

~~~text
 66 | function TextProperties({ style, change, mixed }: ShapeControls) {
 67 |     return (
 68 |         <>
 69 |             <OptionGroup
 70 |                 label="Font family"
 71 |                 mixed={mixed.has("fontFamily")}
 72 |                 value={style.fontFamily}
 73 |                 onChange={(value) => change("fontFamily", value)}
 74 |                 options={(["handwritten", "sans", "mono"] as const).map(
 75 |                     (font, i) => [
 76 |                         font,
 77 |                         ["Handwritten", "Sans-serif", "Monospace"][i],
 78 |                         <span
 79 |                             key={font}
 80 |                             style={{ fontFamily: fonts[font], fontSize: 16 }}
 81 |                         >
 82 |                             Aa
 83 |                         </span>,
 84 |                     ]
 85 |                 )}
 86 |             />
 87 |             <OptionGroup
 88 |                 label="Font size"
 89 |                 mixed={mixed.has("fontSize")}
 90 |                 value={style.fontSize}
 91 |                 onChange={(value) => change("fontSize", value)}
 92 |                 options={fontSizes.map((size, i) => [
 93 |                     size,
 94 |                     ["Small", "Medium", "Large", "Extra large"][i],
 95 |                     ["S", "M", "L", "XL"][i],
 96 |                 ])}
 97 |             />
 98 |             <OptionGroup
 99 |                 label="Font weight"
100 |                 mixed={mixed.has("fontWeight")}
101 |                 value={style.fontWeight}
102 |                 onChange={(value) => change("fontWeight", value)}
103 |                 options={[
104 |                     ["normal", "Normal", <Type key="normal" size={16} />],
105 |                     ["bold", "Bold", <Bold key="bold" size={16} />],
106 |                 ]}
107 |             />
108 |             <OptionGroup
109 |                 label="Alignment"
110 |                 mixed={mixed.has("align")}
111 |                 value={style.align}
112 |                 onChange={(value) => change("align", value)}
113 |                 options={[
114 |                     ["left", "Align left", <AlignLeft key="l" size={16} />],
115 |                     [
116 |                         "center",
117 |                         "Align center",
118 |                         <AlignCenter key="c" size={16} />,
119 |                     ],
120 |                     ["right", "Align right", <AlignRight key="r" size={16} />],
121 |                 ]}
122 |             />
123 |         </>
124 |     );
125 | }
126 |
~~~

### Lines 127–154

Define the four layer commands. Boundary checks disable moves that would leave the array.

~~~text
127 | function LayerControls({ index, count, move }: ShapeControls) {
128 |     const buttons = [
129 |         ["back", "Send to back", ArrowDownToLine, index === 0],
130 |         ["backward", "Send backward", ArrowDown, index === 0],
131 |         ["forward", "Bring forward", ArrowUp, index === count - 1],
132 |         ["front", "Bring to front", ArrowUpToLine, index === count - 1],
133 |     ] as const;
134 |     return (
135 |         <fieldset className="layers">
136 |             <legend>Layers</legend>
137 |             <div className="choices">
138 |                 {buttons.map(([action, label, Icon, disabled]) => (
139 |                     <button
140 |                         type="button"
141 |                         key={action}
142 |                         title={label}
143 |                         aria-label={label}
144 |                         disabled={disabled}
145 |                         onClick={() => move(action)}
146 |                     >
147 |                         <Icon size={16} />
148 |                     </button>
149 |                 ))}
150 |             </div>
151 |         </fieldset>
152 |     );
153 | }
154 |
~~~

### Lines 155–165

Read control state and remember collapse locally. Without a selected kind or drawing tool the panel stays hidden.

~~~text
155 | export default function PropertiesPanel({
156 |     controls,
157 |     theme,
158 | }: {
159 |     controls: ShapeControls;
160 |     theme: Theme;
161 | }) {
162 |     const { kind, style, change, index, keys, mixed, selectedCount } = controls;
163 |     const [collapsed, setCollapsed] = useState(false);
164 |     if (!kind) return null;
165 |
~~~

### Lines 166–176

A collapsed panel exposes only its reopen button. Reopening keeps the selection and defaults.

~~~text
166 |     if (collapsed)
167 |         return (
168 |             <button
169 |                 className="surface panel-toggle"
170 |                 title="Show properties"
171 |                 aria-label="Show properties"
172 |                 onClick={() => setCollapsed(false)}
173 |             >
174 |                 <SlidersHorizontal size={17} />
175 |             </button>
176 |         );
~~~

### Lines 177–205

Render the floating panel and heading. A group displays its shape count.

~~~text
177 |     return (
178 |         <aside
179 |             aria-label="Properties"
180 |             className="surface properties"
181 |             onMouseDown={(event) => {
182 |                 // Keep the editor caret when applying a preset.
183 |                 if (
184 |                     event.target instanceof Element &&
185 |                     event.target.closest("button")
186 |                 )
187 |                     event.preventDefault();
188 |             }}
189 |         >
190 |             <header>
191 |                 <strong>
192 |                     {selectedCount > 1
193 |                         ? selectedCount + " shapes"
194 |                         : names[kind]}
195 |                 </strong>
196 |                 <span>{!selectedCount ? "Defaults" : "Selected"}</span>
197 |                 <button
198 |                     type="button"
199 |                     aria-label="Hide properties"
200 |                     title="Hide properties"
201 |                     onClick={() => setCollapsed(true)}
202 |                 >
203 |                     <ChevronLeft size={16} />
204 |                 </button>
205 |             </header>
~~~

### Lines 206–216

Color means text color for labels and stroke for drawing tools. Mixed values remain explicit.

~~~text
206 |             {keys.includes("color") && (
207 |                 <ColorPicker
208 |                     label={
209 |                         keys.includes("fontFamily") ? "Text color" : "Stroke"
210 |                     }
211 |                     theme={theme}
212 |                     mixed={mixed.has("color")}
213 |                     value={style.color}
214 |                     onChange={(value) => change("color", value)}
215 |                 />
216 |             )}
~~~

### Lines 217–226

Background is available for filled shapes only.

~~~text
217 |             {keys.includes("fill") && (
218 |                 <ColorPicker
219 |                     label="Background"
220 |                     theme={theme}
221 |                     fill
222 |                     mixed={mixed.has("fill")}
223 |                     value={style.fill}
224 |                     onChange={(value) => change("fill", value)}
225 |                 />
226 |             )}
~~~

### Lines 227–239

Use width samples and feed numeric choices into the shared updater.

~~~text
227 |             {keys.includes("strokeWidth") && (
228 |                 <OptionGroup
229 |                     label="Stroke width"
230 |                     mixed={mixed.has("strokeWidth")}
231 |                     value={style.strokeWidth}
232 |                     onChange={(value) => change("strokeWidth", value)}
233 |                     options={widths.map((width, i) => [
234 |                         width,
235 |                         ["Thin", "Medium", "Thick"][i],
236 |                         sample(width),
237 |                     ])}
238 |                 />
239 |             )}
~~~

### Lines 240–252

A second group changes solid, dashed or dotted strokes.

~~~text
240 |             {keys.includes("strokeStyle") && (
241 |                 <OptionGroup
242 |                     label="Stroke style"
243 |                     mixed={mixed.has("strokeStyle")}
244 |                     value={style.strokeStyle}
245 |                     onChange={(value) => change("strokeStyle", value)}
246 |                     options={[
247 |                         ["solid", "Solid", sample(2)],
248 |                         ["dashed", "Dashed", sample(2, "6 5")],
249 |                         ["dotted", "Dotted", sample(2, ".1 5")],
250 |                     ]}
251 |                 />
252 |             )}
~~~

### Lines 253–285

Sloppiness changes the seeded outline style. Edge controls are restricted to compatible polygons.

~~~text
253 |             {keys.includes("roughness") && (
254 |                 <OptionGroup
255 |                     label="Sloppiness"
256 |                     mixed={mixed.has("roughness")}
257 |                     value={style.roughness}
258 |                     onChange={(value) => change("roughness", value)}
259 |                     options={[
260 |                         ["architect", "Architect", curve("M3 14 L31 5")],
261 |                         ["artist", "Artist", curve("M3 15 Q9 8 17 10 T31 5")],
262 |                         [
263 |                             "cartoonist",
264 |                             "Cartoonist",
265 |                             curve("M3 14 Q9 3 13 11 T23 10 T31 5"),
266 |                         ],
267 |                     ]}
268 |                 />
269 |             )}
270 |             {keys.includes("edge") && (
271 |                 <OptionGroup
272 |                     label="Edges"
273 |                     mixed={mixed.has("edge")}
274 |                     value={style.edge}
275 |                     onChange={(value) => change("edge", value)}
276 |                     options={[
277 |                         ["sharp", "Sharp", <Square key="sharp" size={16} />],
278 |                         [
279 |                             "rounded",
280 |                             "Rounded",
281 |                             <SquareRoundCorner key="rounded" size={16} />,
282 |                         ],
283 |                     ]}
284 |                 />
285 |             )}
~~~

### Lines 286–295

Add typography when supported. Opacity is shared. Layer controls require a single valid index.

~~~text
286 |             {keys.includes("fontFamily") && <TextProperties {...controls} />}
287 |             <OpacitySlider
288 |                 mixed={mixed.has("opacity")}
289 |                 value={style.opacity}
290 |                 onChange={(value) => change("opacity", value)}
291 |             />
292 |             {index >= 0 && <LayerControls {...controls} />}
293 |         </aside>
294 |     );
295 | }
~~~

[Study index](../README.md) · [Previous](26-shapeStyles.md) · [Next](28-Controls.md)
