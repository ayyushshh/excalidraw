import { Check, Pipette } from "lucide-react";
import type { ReactNode } from "react";
import { defaultStyle, type Theme } from "../../utils/shapeStyles";

type Option<T> = readonly [value: T, label: string, icon: ReactNode];

export function OptionGroup<T extends string | number>({
    label,
    value,
    mixed,
    options,
    onChange,
}: {
    label: string;
    mixed: boolean;
    value: T;
    options: readonly Option<T>[];
    onChange: (value: T) => void;
}) {
    return (
        <fieldset>
            <legend>
                {label}
                {mixed && " (mixed)"}
            </legend>
            <div className="choices">
                {options.map(([item, name, icon]) => (
                    <button
                        key={item}
                        title={name}
                        aria-label={name}
                        aria-pressed={!mixed && item === value}
                        type="button"
                        onClick={() => onChange(item)}
                    >
                        {icon}
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

const darkColors = ["#ff8787", "#69db9f", "#74b5ff", "#ffb454"];
const lightColors = ["#e03131", "#168554", "#1971c2", "#e67700"];
const fills = ["#ffc9c9", "#b2f2bb", "#a5d8ff", "#ffec99"];

export function ColorPicker({
    label,
    value,
    mixed,
    theme,
    fill = false,
    onChange,
}: {
    label: string;
    mixed: boolean;
    value: string;
    theme: Theme;
    fill?: boolean;
    onChange: (color: string) => void;
}) {
    const colors = fill
        ? ["transparent", ...fills]
        : [
              defaultStyle(theme).color,
              ...(theme === "dark" ? darkColors : lightColors),
          ];
    const names = [
        fill ? "No fill" : theme === "dark" ? "White" : "Black",
        "Red",
        "Green",
        "Blue",
        "Orange",
    ];
    const current = value.toLowerCase();
    const custom = !mixed && !colors.includes(current);
    return (
        <fieldset>
            <legend>
                {label}
                {mixed && " (mixed)"}
            </legend>
            <div className="swatches">
                {colors.map((color, index) => (
                    <button
                        key={color}
                        type="button"
                        title={names[index]}
                        aria-label={label + " " + names[index]}
                        aria-pressed={!mixed && color === current}
                        onClick={() => onChange(color)}
                        className={color === "transparent" ? "checker" : ""}
                        style={{ backgroundColor: color }}
                    >
                        {!mixed && current === color && (
                            <Check size={13} strokeWidth={3} />
                        )}
                    </button>
                ))}
                <label
                    title={"Custom " + label.toLowerCase()}
                    className="custom-color"
                    data-active={custom}
                    style={{ backgroundColor: custom ? value : undefined }}
                >
                    <Pipette size={14} />
                    <input
                        type="color"
                        aria-label={"Custom " + label.toLowerCase()}
                        value={current === "transparent" ? "#ffffff" : current}
                        onChange={(event) => onChange(event.target.value)}
                    />
                </label>
            </div>
        </fieldset>
    );
}

export function OpacitySlider({
    value,
    mixed,
    onChange,
}: {
    mixed: boolean;
    value: number;
    onChange: (opacity: number) => void;
}) {
    return (
        <label className="opacity-control">
            <span>
                Opacity <output>{mixed ? "Mixed" : value + "%"}</output>
            </span>
            <input
                type="range"
                min="0"
                max="100"
                aria-label="Opacity"
                value={mixed ? 50 : value}
                aria-valuetext={mixed ? "Mixed" : value + "%"}
                onChange={(event) => onChange(event.target.valueAsNumber)}
            />
        </label>
    );
}
