import type { Style } from "../types";
import { textLayout, opacityOf } from "../utils/shapeStyles";
import { worldToScreen, type Viewport } from "../utils/coordinates";

export type TextInput = {
    id?: string;
    x: number;
    y: number;
    value: string;
};

export default function TextEditor({
    viewport,
    style,
    textInput,
    setTextEditor,
    finishTextEditing,
    onCancel,
}: {
    viewport: Viewport;
    style: Style;
    textInput: TextInput;
    setTextEditor: (input: TextInput) => void;
    finishTextEditing: (input: TextInput) => void;
    onCancel: () => void;
}) {
    const layout = textLayout(textInput.value, style);
    const screen = worldToScreen(textInput, viewport);
    return (
        <textarea
            autoFocus
            rows={textInput.value.split("\n").length}
            wrap="off"
            value={textInput.value}
            onChange={(event) =>
                setTextEditor({
                    ...textInput,
                    value: event.target.value,
                })
            }
            onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    finishTextEditing(textInput);
                }

                if (event.key === "Escape") {
                    event.preventDefault();
                    onCancel();
                }
            }}

            style={{
                position: "absolute",
                left: screen.x,
                top: screen.y,
                transformOrigin: "top left",
                transform: "scale(" + viewport.scale + ")",
                fontFamily: layout.fontFamily,
                fontWeight: layout.weight,
                fontSize: style.fontSize,
                width: layout.width,
                textAlign: style.align,
                color: style.color,
                opacity: Math.max(0.2, opacityOf(style.opacity)),
                lineHeight: 1,
                overflow: "hidden",
                whiteSpace: "pre",
            }}
            className="
                        z-20 resize-none
                        border-0
                        bg-transparent p-0
                        outline-none
                    "
            placeholder="Type something..."
        />
    );
}
