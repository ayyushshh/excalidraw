# draw/components/properties/Controls.tsx

[Study index](../README.md) · [Previous](27-PropertiesPanel.md) · [Next](29-outline.md) · [Open source](../../draw/components/properties/Controls.tsx)

### Lines 1–6

Each typed option binds a value to its label and visual sample.

~~~text
  1 | import { Check, Pipette } from "lucide-react";
  2 | import type { ReactNode } from "react";
  3 | import { defaultStyle, type Theme } from "../../utils/shapeStyles";
  4 |
  5 | type Option<T> = readonly [value: T, label: string, icon: ReactNode];
  6 |
~~~

### Lines 7–19

OptionGroup accepts options and a change callback using the same value type.

~~~text
  7 | export function OptionGroup<T extends string | number>({
  8 |     label,
  9 |     value,
 10 |     mixed,
 11 |     options,
 12 |     onChange,
 13 | }: {
 14 |     label: string;
 15 |     mixed: boolean;
 16 |     value: T;
 17 |     options: readonly Option<T>[];
 18 |     onChange: (value: T) => void;
 19 | }) {
~~~

### Lines 20–43

Generate one button per option. A mixed selection has no single pressed option.

~~~text
 20 |     return (
 21 |         <fieldset>
 22 |             <legend>
 23 |                 {label}
 24 |                 {mixed && " (mixed)"}
 25 |             </legend>
 26 |             <div className="choices">
 27 |                 {options.map(([item, name, icon]) => (
 28 |                     <button
 29 |                         key={item}
 30 |                         title={name}
 31 |                         aria-label={name}
 32 |                         aria-pressed={!mixed && item === value}
 33 |                         type="button"
 34 |                         onClick={() => onChange(item)}
 35 |                     >
 36 |                         {icon}
 37 |                     </button>
 38 |                 ))}
 39 |             </div>
 40 |         </fieldset>
 41 |     );
 42 | }
 43 |
~~~

### Lines 44–47

Define light, dark and fill swatches. The separate fill collection can offer transparency.

~~~text
 44 | const darkColors = ["#ff8787", "#69db9f", "#74b5ff", "#ffb454"];
 45 | const lightColors = ["#e03131", "#168554", "#1971c2", "#e67700"];
 46 | const fills = ["#ffc9c9", "#b2f2bb", "#a5d8ff", "#ffec99"];
 47 |
~~~

### Lines 48–62

ColorPicker takes the target value, theme and mixed flag. Its parent decides whether this edits ink or fill.

~~~text
 48 | export function ColorPicker({
 49 |     label,
 50 |     value,
 51 |     mixed,
 52 |     theme,
 53 |     fill = false,
 54 |     onChange,
 55 | }: {
 56 |     label: string;
 57 |     mixed: boolean;
 58 |     value: string;
 59 |     theme: Theme;
 60 |     fill?: boolean;
 61 |     onChange: (color: string) => void;
 62 | }) {
~~~

### Lines 63–77

Choose a palette and readable names. Normalize case before checking if the current color is custom.

~~~text
 63 |     const colors = fill
 64 |         ? ["transparent", ...fills]
 65 |         : [
 66 |               defaultStyle(theme).color,
 67 |               ...(theme === "dark" ? darkColors : lightColors),
 68 |           ];
 69 |     const names = [
 70 |         fill ? "No fill" : theme === "dark" ? "White" : "Black",
 71 |         "Red",
 72 |         "Green",
 73 |         "Blue",
 74 |         "Orange",
 75 |     ];
 76 |     const current = value.toLowerCase();
 77 |     const custom = !mixed && !colors.includes(current);
~~~

### Lines 78–101

Render the color buttons and their selected markers. Send a choice back to the shared change handler.

~~~text
 78 |     return (
 79 |         <fieldset>
 80 |             <legend>
 81 |                 {label}
 82 |                 {mixed && " (mixed)"}
 83 |             </legend>
 84 |             <div className="swatches">
 85 |                 {colors.map((color, index) => (
 86 |                     <button
 87 |                         key={color}
 88 |                         type="button"
 89 |                         title={names[index]}
 90 |                         aria-label={label + " " + names[index]}
 91 |                         aria-pressed={!mixed && color === current}
 92 |                         onClick={() => onChange(color)}
 93 |                         className={color === "transparent" ? "checker" : ""}
 94 |                         style={{ backgroundColor: color }}
 95 |                     >
 96 |                         {!mixed && current === color && (
 97 |                             <Check size={13} strokeWidth={3} />
 98 |                         )}
 99 |                     </button>
100 |                 ))}
101 |                 <label
~~~

### Lines 102–119

A native color input handles arbitrary colors. Use a valid hex fallback when the current fill is transparent.

~~~text
102 |                     title={"Custom " + label.toLowerCase()}
103 |                     className="custom-color"
104 |                     data-active={custom}
105 |                     style={{ backgroundColor: custom ? value : undefined }}
106 |                 >
107 |                     <Pipette size={14} />
108 |                     <input
109 |                         type="color"
110 |                         aria-label={"Custom " + label.toLowerCase()}
111 |                         value={current === "transparent" ? "#ffffff" : current}
112 |                         onChange={(event) => onChange(event.target.value)}
113 |                     />
114 |                 </label>
115 |             </div>
116 |         </fieldset>
117 |     );
118 | }
119 |
~~~

### Lines 120–128

OpacitySlider receives a number and a separate mixed flag. Do not average the selected values.

~~~text
120 | export function OpacitySlider({
121 |     value,
122 |     mixed,
123 |     onChange,
124 | }: {
125 |     mixed: boolean;
126 |     value: number;
127 |     onChange: (opacity: number) => void;
128 | }) {
~~~

### Lines 129–145

Show Mixed or the actual percentage. A mixed slider starts at the midpoint until changed. valueAsNumber sends a numeric patch.

~~~text
129 |     return (
130 |         <label className="opacity-control">
131 |             <span>
132 |                 Opacity <output>{mixed ? "Mixed" : value + "%"}</output>
133 |             </span>
134 |             <input
135 |                 type="range"
136 |                 min="0"
137 |                 max="100"
138 |                 aria-label="Opacity"
139 |                 value={mixed ? 50 : value}
140 |                 aria-valuetext={mixed ? "Mixed" : value + "%"}
141 |                 onChange={(event) => onChange(event.target.valueAsNumber)}
142 |             />
143 |         </label>
144 |     );
145 | }
~~~

[Study index](../README.md) · [Previous](27-PropertiesPanel.md) · [Next](29-outline.md)
