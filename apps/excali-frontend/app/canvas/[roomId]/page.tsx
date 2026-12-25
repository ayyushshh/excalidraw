
"use client";

import { useRef, useEffect, useState } from "react";
import {
    RectangleHorizontal,
    Circle,
    MoveRight,
    Type,
    Diamond,
    Hand,
    Image as ImageIcon,
    Eraser,
} from "lucide-react";

import {
    drawAllShapes,
    existingShapes,
    initDrawLogic,
} from "@/draw/page";

type TextInput = {
    x: number;
    y: number;
    value: string;
};

type Tool =
    | "Rectangle"
    | "Circle"
    | "Line"
    | "Text"
    | "Pointer"
    | "diamond"
    | "Image"
    | "eraser";

type ToolButtonProps = {
    label: string;
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
};

function ToolButton({
    label,
    active,
    onClick,
    children,
}: ToolButtonProps) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            onClick={onClick}
            className={`
                group relative flex h-10 w-10 items-center
                justify-center rounded-lg
                transition-all duration-150
                ${
                    active
                        ? "bg-violet-500/20 text-violet-300 ring-1 ring-violet-400/40"
                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                }
            `}
        >
            {children}

            <span
                className="
                    pointer-events-none absolute left-1/2 top-12
                    z-50 -translate-x-1/2 whitespace-nowrap
                    rounded-md border border-white/10
                    bg-[#202024] px-2 py-1
                    text-xs text-white shadow-lg
                    opacity-0 transition-opacity
                    group-hover:opacity-100
                "
            >
                {label}
            </span>
        </button>
    );
}

export default function Page() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [shapes, setShapes] = useState<Tool>("Pointer");
    const [textInput, setTextInput] = useState<TextInput | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) return;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const ctx = canvas.getContext("2d");

        if (ctx) {
            drawAllShapes(ctx, canvas, existingShapes);
        }
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) return;

        if (
            shapes === "Rectangle" ||
            shapes === "Circle" ||
            shapes === "Line" ||
            shapes === "diamond" ||
            shapes === "eraser"
        ) {
            return initDrawLogic(canvas, shapes);
        }
    }, [shapes]);

    const handleCanvasClick = (
        e: React.MouseEvent<HTMLCanvasElement>
    ) => {
        if (shapes !== "Text") return;

        const canvas = canvasRef.current;

        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();

        setTextInput({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            value: "",
        });
    };

    const finishTextEditing = (input: TextInput | null) => {
        if (!input) return;

        const value = input.value.trim();

        if (value) {
            existingShapes.push({
                type: "text",
                x: input.x,
                y: input.y,
                text: value,
                color: "#ffffff",
                fontSize: "medium",
                fontWeight: "normal",
            });

            const canvas = canvasRef.current;
            const ctx = canvas?.getContext("2d");

            if (canvas && ctx) {
                ctx.clearRect(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                drawAllShapes(ctx, canvas, existingShapes);
            }
        }

        setTextInput(null);
        setShapes("Pointer");
    };

    const selectTool = (tool: Tool) => {
        setTextInput(null);
        setShapes(tool);
    };

    return (
        <div
            className="
                relative h-screen w-full overflow-hidden
                bg-[#121212]
            "
        >
            <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="
                    absolute inset-0 block
                    h-full w-full
                "
            />

            <div
                className="
                    absolute left-1/2 top-4 z-30
                    flex -translate-x-1/2 items-center gap-1.5
                    rounded-xl border border-white/10
                    bg-[#232329]/95 p-2
                    shadow-2xl shadow-black/30
                    backdrop-blur-xl
                "
            >
                <ToolButton
                    label="Rectangle"
                    active={shapes === "Rectangle"}
                    onClick={() => selectTool("Rectangle")}
                >
                    <RectangleHorizontal
                        size={19}
                        strokeWidth={1.8}
                    />
                </ToolButton>

                <ToolButton
                    label="Circle"
                    active={shapes === "Circle"}
                    onClick={() => selectTool("Circle")}
                >
                    <Circle size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Line"
                    active={shapes === "Line"}
                    onClick={() => selectTool("Line")}
                >
                    <MoveRight size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Diamond"
                    active={shapes === "diamond"}
                    onClick={() => selectTool("diamond")}
                >
                    <Diamond size={19} strokeWidth={1.8} />
                </ToolButton>

                <div className="mx-1 h-7 w-px bg-white/10" />

                <ToolButton
                    label="Text"
                    active={shapes === "Text"}
                    onClick={() => selectTool("Text")}
                >
                    <Type size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Image"
                    active={shapes === "Image"}
                    onClick={() => selectTool("Image")}
                >
                    <ImageIcon size={19} strokeWidth={1.8} />
                </ToolButton>

                <div className="mx-1 h-7 w-px bg-white/10" />

                <ToolButton
                    label="Pointer"
                    active={shapes === "Pointer"}
                    onClick={() => selectTool("Pointer")}
                >
                    <Hand size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Eraser"
                    active={shapes === "eraser"}
                    onClick={() => selectTool("eraser")}
                >
                    <Eraser size={19} strokeWidth={1.8} />
                </ToolButton>
            </div>

            {textInput && (
                <textarea
                    autoFocus
                    rows={1}
                    value={textInput.value}
                    onChange={(e) => {
                        const value = e.target.value;

                        setTextInput((prev) =>
                            prev
                                ? { ...prev, value }
                                : null
                        );
                    }}
                    onKeyDown={(e) => {
                        if (
                            e.key === "Enter" &&
                            !e.shiftKey
                        ) {
                            e.preventDefault();
                            e.currentTarget.blur();
                        }

                        if (e.key === "Escape") {
                            setTextInput(null);
                            setShapes("Pointer");
                        }
                    }}
                    onBlur={() => finishTextEditing(textInput)}
                    style={{
                        position: "absolute",
                        left: textInput.x,
                        top: textInput.y,
                        minWidth: "150px",
                        minHeight: "30px",
                        fontSize: "18px",
                        lineHeight: "24px",
                        overflow: "hidden",
                    }}
                    className="
                        z-20 resize-none
                        border border-transparent
                        bg-transparent p-0
                        text-gray-300 outline-none
                    "
                    placeholder="Type something..."
                />
            )}
        </div>
    );
}
