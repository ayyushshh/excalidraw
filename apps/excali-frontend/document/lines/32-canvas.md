# draw/canvas.css

[Study index](../README.md) · [Previous](31-ThemeToggle.md) · [Next](33-roomStorage.md) · [Open source](../../draw/canvas.css)

### Lines 1–7

Register the bundled variable font with normal through bold weights. Only elements using its family opt in.

~~~text
  1 | @font-face {
  2 |     font-family: "Caveat";
  3 |     src: url("/fonts/caveat/Caveat.ttf") format("truetype");
  4 |     font-weight: 400 700;
  5 |     font-display: swap;
  6 | }
  7 |
~~~

### Lines 8–27

The drawing root defines light theme colors, clips the Stage and sizes the app to the dynamic viewport height.

~~~text
  8 | .drawing-app {
  9 |     --paper: #fafafa;
 10 |     --surface: #ffffff;
 11 |     --ink: #282936;
 12 |     --muted: #636573;
 13 |     --line: #e5e5ec;
 14 |     --well: #f2f2f6;
 15 |     --hover: #eaeaf1;
 16 |     --accent: #6356d6;
 17 |     --active: #eae7ff;
 18 |     --shadow: 0 2px 5px #20203708, 0 6px 22px #20203708;
 19 |     color-scheme: light;
 20 |     color: var(--ink);
 21 |     background: var(--paper);
 22 |     position: relative;
 23 |     height: 100dvh;
 24 |     overflow: hidden;
 25 |     font-family: var(--font-geist-sans), Arial, sans-serif;
 26 |     font-size: 13px;
 27 | }
~~~

### Lines 28–40

Dark mode overrides the same tokens. Controls use variables so their markup can stay identical.

~~~text
 28 | .drawing-app[data-theme="dark"] {
 29 |     color-scheme: dark;
 30 |     --paper: #161619;
 31 |     --surface: #232329;
 32 |     --ink: #f1f1f5;
 33 |     --muted: #bbbcc9;
 34 |     --line: #393941;
 35 |     --well: #303038;
 36 |     --hover: #40404c;
 37 |     --accent: #c0b7ff;
 38 |     --active: #463e70;
 39 |     --shadow: 0 3px 15px #0002;
 40 | }
~~~

### Lines 41–49

Surface gives floating controls their shared border, background, elevation and stacking order.

~~~text
 41 | .drawing-app .surface {
 42 |     position: absolute;
 43 |     z-index: 30;
 44 |     border: 1px solid var(--line);
 45 |     border-radius: 12px;
 46 |     background: var(--surface);
 47 |     box-shadow: var(--shadow);
 48 |     user-select: none;
 49 | }
~~~

### Lines 50–78

Button layout, hover, disabled, pressed and keyboard focus rules provide consistent feedback.

~~~text
 50 | .drawing-app button {
 51 |     display: flex;
 52 |     position: relative;
 53 |     align-items: center;
 54 |     justify-content: center;
 55 |     flex-shrink: 0;
 56 |     width: 34px;
 57 |     height: 34px;
 58 |     border-radius: 7px;
 59 |     color: inherit;
 60 |     cursor: pointer;
 61 |     touch-action: manipulation;
 62 | }
 63 | .drawing-app button:hover:not(:disabled) {
 64 |     background-color: var(--hover);
 65 | }
 66 | .drawing-app button:disabled {
 67 |     opacity: 0.35;
 68 |     cursor: default;
 69 | }
 70 | .drawing-app button[aria-pressed="true"] {
 71 |     background-color: var(--active);
 72 |     color: var(--accent);
 73 | }
 74 | .drawing-app button:focus-visible,
 75 | .drawing-app .custom-color:focus-within {
 76 |     outline: 2px solid var(--accent);
 77 |     outline-offset: 2px;
 78 | }
~~~

### Lines 79–114

Center the drawing toolbar and distinguish active icons. Tooltips appear on hover or focus.

~~~text
 79 | .drawing-app .tools {
 80 |     top: 12px;
 81 |     left: 50%;
 82 |     transform: translateX(-50%);
 83 |     display: flex;
 84 |     gap: 2px;
 85 |     padding: 5px;
 86 | }
 87 | .tools button:is([aria-label="Rectangle"], [aria-label="Eraser"]) {
 88 |     margin-left: 10px;
 89 | }
 90 | .tools button:is([aria-label="Rectangle"], [aria-label="Eraser"])::before {
 91 |     content: "";
 92 |     position: absolute;
 93 |     left: -6px;
 94 |     width: 1px;
 95 |     height: 18px;
 96 |     background: var(--line);
 97 | }
 98 | .tools .tool-tip {
 99 |     position: absolute;
100 |     top: calc(100% + 10px);
101 |     padding: 5px 9px;
102 |     border-radius: 6px;
103 |     color: var(--surface);
104 |     background: var(--ink);
105 |     font-size: 12px;
106 |     white-space: nowrap;
107 |     pointer-events: none;
108 |     opacity: 0;
109 | }
110 | .tools button:hover .tool-tip,
111 | .tools button:focus-visible .tool-tip {
112 |     opacity: 1;
113 |     transition: opacity 0.12s 0.35s;
114 | }
~~~

### Lines 115–136

Anchor the theme switch and edit buttons on the right. The edit and zoom rows share spacing and button sizing.

~~~text
115 | .drawing-app .theme-toggle {
116 |     top: 12px;
117 |     right: 16px;
118 |     width: 42px;
119 |     height: 42px;
120 | }
121 | .drawing-app .edit-controls {
122 |     right: 16px;
123 | }
124 | .drawing-app .edit-controls,
125 | .drawing-app .zoom-controls {
126 |     display: flex;
127 |     align-items: center;
128 |     bottom: 16px;
129 |     padding: 4px;
130 |     gap: 2px;
131 | }
132 | .edit-controls button,
133 | .zoom-controls button {
134 |     width: 31px;
135 |     height: 31px;
136 | }
~~~

### Lines 137–146

Reserve a wider target for the percentage and draw a divider before reset.

~~~text
137 | .zoom-controls button:nth-child(2) {
138 |     width: 54px;
139 |     font-size: 12px;
140 | }
141 | .zoom-controls .divider {
142 |     width: 1px;
143 |     height: 17px;
144 |     margin: 0 3px;
145 |     background: var(--line);
146 | }
~~~

### Lines 147–171

Position the panel or its collapsed button. Limit panel height and scroll its contents so the canvas remains available.

~~~text
147 | .properties,
148 | .panel-toggle {
149 |     top: 74px;
150 |     left: 16px;
151 | }
152 | .drawing-app .panel-toggle {
153 |     width: 40px;
154 |     height: 40px;
155 | }
156 | .drawing-app .properties {
157 |     width: 222px;
158 |     max-height: calc(100dvh - 146px);
159 |     overflow: auto;
160 |     overscroll-behavior: contain;
161 |     scrollbar-width: thin;
162 |     scrollbar-color: var(--line) transparent;
163 |     display: flex;
164 |     flex-direction: column;
165 |     gap: 14px;
166 |     padding: 12px 14px 16px;
167 | }
168 | .properties > * {
169 |     flex-shrink: 0;
170 |     min-width: 0;
171 | }
~~~

### Lines 172–199

The header, legend and labels separate the current selection from its editable fields.

~~~text
172 | .properties header {
173 |     display: flex;
174 |     gap: 8px;
175 |     align-items: center;
176 |     border-bottom: 1px solid var(--line);
177 |     padding-bottom: 9px;
178 | }
179 | .properties header strong {
180 |     font-size: 14px;
181 |     font-weight: 600;
182 | }
183 | .properties header span {
184 |     font-size: 11px;
185 |     color: var(--muted);
186 | }
187 | .properties header button {
188 |     width: 25px;
189 |     height: 25px;
190 |     margin-left: auto;
191 |     color: var(--muted);
192 | }
193 | .properties legend,
194 | .opacity-control span {
195 |     font-size: 12px;
196 |     font-weight: 500;
197 |     color: var(--muted);
198 |     margin-bottom: 6px;
199 | }
~~~

### Lines 200–234

Arrange icon options and color swatches. Pressed options use the current theme.

~~~text
200 | .properties .choices,
201 | .properties .swatches {
202 |     display: flex;
203 |     gap: 6px;
204 |     align-items: center;
205 | }
206 | .properties .choices button {
207 |     background: var(--well);
208 |     height: 30px;
209 |     flex: 1;
210 |     font-weight: 500;
211 | }
212 | .properties .choices button[aria-pressed="true"] {
213 |     background: var(--active);
214 |     color: var(--accent);
215 |     box-shadow: inset 0 0 0 1px
216 |         color-mix(in srgb, var(--accent) 45%, transparent);
217 | }
218 | .properties .swatches {
219 |     justify-content: space-between;
220 |     gap: 3px;
221 |     padding: 2px;
222 | }
223 | .properties .swatches button,
224 | .properties .custom-color {
225 |     position: relative;
226 |     display: grid;
227 |     place-items: center;
228 |     width: 24px;
229 |     height: 24px;
230 |     border-radius: 6px;
231 |     border: 1px solid #8884;
232 |     cursor: pointer;
233 |     background-color: var(--well);
234 | }
~~~

### Lines 235–259

Show current swatches and place a native color input over the custom picker. The checker pattern denotes transparency.

~~~text
235 | .swatches button[aria-pressed="true"],
236 | .custom-color[data-active="true"] {
237 |     outline: 2px solid var(--accent);
238 |     outline-offset: 2px;
239 | }
240 | .swatches svg {
241 |     color: white;
242 |     filter: drop-shadow(0 1px 1px #0009) drop-shadow(0 0 1px #0007);
243 | }
244 | .custom-color:not([data-active="true"]) svg {
245 |     color: var(--ink);
246 |     filter: none;
247 | }
248 | .custom-color input {
249 |     position: absolute;
250 |     inset: 0;
251 |     width: 100%;
252 |     height: 100%;
253 |     opacity: 0;
254 |     cursor: pointer;
255 | }
256 | .swatches .checker {
257 |     background: repeating-conic-gradient(#cacbd3 0 25%, white 0 50%) center/10px
258 |         10px;
259 | }
~~~

### Lines 260–274

Lay out the opacity label, number and range input.

~~~text
260 | .opacity-control span {
261 |     display: flex;
262 |     justify-content: space-between;
263 | }
264 | .opacity-control output {
265 |     font-variant-numeric: tabular-nums;
266 |     color: var(--ink);
267 | }
268 | .opacity-control input {
269 |     display: block;
270 |     width: 100%;
271 |     accent-color: var(--accent);
272 |     cursor: pointer;
273 |     height: 16px;
274 | }
~~~

### Lines 275–290

Coarse input receives larger touch targets.

~~~text
275 | @media (pointer: coarse) {
276 |     .tools button,
277 |     .edit-controls button,
278 |     .zoom-controls button {
279 |         width: 39px;
280 |         height: 39px;
281 |     }
282 |     .properties .choices button {
283 |         height: 36px;
284 |     }
285 |     .properties .swatches button,
286 |     .properties .custom-color {
287 |         width: 26px;
288 |         height: 26px;
289 |     }
290 | }
~~~

### Lines 291–317

On narrow windows the tools scroll horizontally. The theme and panel use smaller insets.

~~~text
291 | @media (max-width: 610px) {
292 |     .drawing-app .tools {
293 |         top: 8px;
294 |         left: 8px;
295 |         right: 58px;
296 |         transform: none;
297 |         overflow-x: auto;
298 |         scrollbar-width: thin;
299 |     }
300 |     .tools .tool-tip {
301 |         display: none;
302 |     }
303 |     .drawing-app .theme-toggle {
304 |         top: 8px;
305 |         right: 8px;
306 |     }
307 |     .drawing-app .properties,
308 |     .drawing-app .panel-toggle {
309 |         left: 8px;
310 |         top: 72px;
311 |     }
312 |     .drawing-app .properties {
313 |         width: min(210px, calc(100vw - 16px));
314 |         padding: 10px;
315 |         gap: 10px;
316 |     }
317 | }
~~~

### Lines 318–324

Reduce the panel height on short displays.

~~~text
318 | @media (max-height: 510px) {
319 |     .drawing-app .properties {
320 |         gap: 10px;
321 |         max-height: calc(100dvh - 142px);
322 |     }
323 | }
324 |
~~~

### Lines 325–330

Move editing controls above zoom on small screens.

~~~text
325 | @media (max-width: 540px) {
326 |     .drawing-app .edit-controls {
327 |         bottom: 72px;
328 |         right: 8px;
329 |     }
330 | }
~~~

[Study index](../README.md) · [Previous](31-ThemeToggle.md) · [Next](33-roomStorage.md)
