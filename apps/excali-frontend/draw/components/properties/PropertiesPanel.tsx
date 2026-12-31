import { useState } from "react";
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    ArrowDown,
    ArrowDownToLine,
    ArrowUp,
    ArrowUpToLine,
    Bold,
    ChevronLeft,
    SlidersHorizontal,
    Square,
    SquareRoundCorner,
    Type,
} from "lucide-react";
import type { ShapeControls } from "../../hooks/useShapeStyle";
import {
    fonts,
    fontSizes,
    widths,
    type Kind,
    type Theme,
} from "../../utils/shapeStyles";
import { ColorPicker, OpacitySlider, OptionGroup } from "./Controls";

const names: Record<Kind, string> = {
    rect: "Rectangle",
    circle: "Circle",
    line: "Line",
    arrow: "Arrow",
    diamond: "Diamond",
    pencil: "Pencil",
    text: "Text",
    image: "Image",
};

function sample(width: number, dash?: string) {
    return (
        <svg width="32" height="14" aria-hidden="true">
            <path
                d="M3 7 H29"
                stroke="currentColor"
                strokeWidth={width}
                strokeDasharray={dash}
                strokeLinecap="round"
            />
        </svg>
    );
}

function curve(d: string) {
    return (
        <svg width="34" height="20" aria-hidden="true">
            <path
                d={d}
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                fill="none"
            />
        </svg>
    );
}

function TextProperties({ style, change, mixed }: ShapeControls) {
    return (
        <>
            <OptionGroup
                label="Font family"
                mixed={mixed.has("fontFamily")}
                value={style.fontFamily}
                onChange={(value) => change("fontFamily", value)}
                options={(["handwritten", "sans", "mono"] as const).map(
                    (font, i) => [
                        font,
                        ["Handwritten", "Sans-serif", "Monospace"][i],
                        <span
                            key={font}
                            style={{ fontFamily: fonts[font], fontSize: 16 }}
                        >
                            Aa
                        </span>,
                    ]
                )}
            />
            <OptionGroup
                label="Font size"
                mixed={mixed.has("fontSize")}
                value={style.fontSize}
                onChange={(value) => change("fontSize", value)}
                options={fontSizes.map((size, i) => [
                    size,
                    ["Small", "Medium", "Large", "Extra large"][i],
                    ["S", "M", "L", "XL"][i],
                ])}
            />
            <OptionGroup
                label="Font weight"
                mixed={mixed.has("fontWeight")}
                value={style.fontWeight}
                onChange={(value) => change("fontWeight", value)}
                options={[
                    ["normal", "Normal", <Type key="normal" size={16} />],
                    ["bold", "Bold", <Bold key="bold" size={16} />],
                ]}
            />
            <OptionGroup
                label="Alignment"
                mixed={mixed.has("align")}
                value={style.align}
                onChange={(value) => change("align", value)}
                options={[
                    ["left", "Align left", <AlignLeft key="l" size={16} />],
                    [
                        "center",
                        "Align center",
                        <AlignCenter key="c" size={16} />,
                    ],
                    ["right", "Align right", <AlignRight key="r" size={16} />],
                ]}
            />
        </>
    );
}

function LayerControls({ index, count, move }: ShapeControls) {
    const buttons = [
        ["back", "Send to back", ArrowDownToLine, index === 0],
        ["backward", "Send backward", ArrowDown, index === 0],
        ["forward", "Bring forward", ArrowUp, index === count - 1],
        ["front", "Bring to front", ArrowUpToLine, index === count - 1],
    ] as const;
    return (
        <fieldset className="layers">
            <legend>Layers</legend>
            <div className="choices">
                {buttons.map(([action, label, Icon, disabled]) => (
                    <button
                        type="button"
                        key={action}
                        title={label}
                        aria-label={label}
                        disabled={disabled}
                        onClick={() => move(action)}
                    >
                        <Icon size={16} />
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

export default function PropertiesPanel({
    controls,
    theme,
}: {
    controls: ShapeControls;
    theme: Theme;
}) {
    const { kind, style, change, index, keys, mixed, selectedCount } = controls;
    const [collapsed, setCollapsed] = useState(false);
    if (!kind) return null;

    if (collapsed)
        return (
            <button
                className="surface panel-toggle"
                title="Show properties"
                aria-label="Show properties"
                onClick={() => setCollapsed(false)}
            >
                <SlidersHorizontal size={17} />
            </button>
        );
    return (
        <aside
            aria-label="Properties"
            className="surface properties"
            onMouseDown={(event) => {
                // Keep the editor caret when applying a preset.
                if (
                    event.target instanceof Element &&
                    event.target.closest("button")
                )
                    event.preventDefault();
            }}
        >
            <header>
                <strong>
                    {selectedCount > 1
                        ? selectedCount + " shapes"
                        : names[kind]}
                </strong>
                <span>{!selectedCount ? "Defaults" : "Selected"}</span>
                <button
                    type="button"
                    aria-label="Hide properties"
                    title="Hide properties"
                    onClick={() => setCollapsed(true)}
                >
                    <ChevronLeft size={16} />
                </button>
            </header>
            {keys.includes("color") && (
                <ColorPicker
                    label={
                        keys.includes("fontFamily") ? "Text color" : "Stroke"
                    }
                    theme={theme}
                    mixed={mixed.has("color")}
                    value={style.color}
                    onChange={(value) => change("color", value)}
                />
            )}
            {keys.includes("fill") && (
                <ColorPicker
                    label="Background"
                    theme={theme}
                    fill
                    mixed={mixed.has("fill")}
                    value={style.fill}
                    onChange={(value) => change("fill", value)}
                />
            )}
            {keys.includes("strokeWidth") && (
                <OptionGroup
                    label="Stroke width"
                    mixed={mixed.has("strokeWidth")}
                    value={style.strokeWidth}
                    onChange={(value) => change("strokeWidth", value)}
                    options={widths.map((width, i) => [
                        width,
                        ["Thin", "Medium", "Thick"][i],
                        sample(width),
                    ])}
                />
            )}
            {keys.includes("strokeStyle") && (
                <OptionGroup
                    label="Stroke style"
                    mixed={mixed.has("strokeStyle")}
                    value={style.strokeStyle}
                    onChange={(value) => change("strokeStyle", value)}
                    options={[
                        ["solid", "Solid", sample(2)],
                        ["dashed", "Dashed", sample(2, "6 5")],
                        ["dotted", "Dotted", sample(2, ".1 5")],
                    ]}
                />
            )}
            {keys.includes("roughness") && (
                <OptionGroup
                    label="Sloppiness"
                    mixed={mixed.has("roughness")}
                    value={style.roughness}
                    onChange={(value) => change("roughness", value)}
                    options={[
                        ["architect", "Architect", curve("M3 14 L31 5")],
                        ["artist", "Artist", curve("M3 15 Q9 8 17 10 T31 5")],
                        [
                            "cartoonist",
                            "Cartoonist",
                            curve("M3 14 Q9 3 13 11 T23 10 T31 5"),
                        ],
                    ]}
                />
            )}
            {keys.includes("edge") && (
                <OptionGroup
                    label="Edges"
                    mixed={mixed.has("edge")}
                    value={style.edge}
                    onChange={(value) => change("edge", value)}
                    options={[
                        ["sharp", "Sharp", <Square key="sharp" size={16} />],
                        [
                            "rounded",
                            "Rounded",
                            <SquareRoundCorner key="rounded" size={16} />,
                        ],
                    ]}
                />
            )}
            {keys.includes("fontFamily") && <TextProperties {...controls} />}
            <OpacitySlider
                mixed={mixed.has("opacity")}
                value={style.opacity}
                onChange={(value) => change("opacity", value)}
            />
            {index >= 0 && <LayerControls {...controls} />}
        </aside>
    );
}
