
"use client";

import { useRef, useEffect, useState } from "react";
import {
    initDrawLogic,
    drawAllShapes,
    existingShapes,
} from "@/draw/page";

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
    | "Diamond"
    | "Image"
    | "Eraser";

function Page() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [shapes, setShapes] = useState<Tool>("Pointer");
    const [textInput, setTextInput] = useState<TextInput | null>(null);

    // Initialize the canvas and draw existing shapes.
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

    // Initialize drawing logic for drag-based tools.
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        if (
            shapes === "Rectangle" ||
            shapes === "Circle" ||
            shapes === "Line" ||
            shapes === "Diamond"
        ) {
            return initDrawLogic(canvas, shapes);
        }
    }, [shapes]);

    // Clicking the canvas in Text mode opens an editor.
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

    // Save the text as a normal canvas shape.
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
        <div className="h-screen w-full bg-[#121212] relative overflow-hidden">
            <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="absolute inset-0 block w-full h-full"
            />

            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center gap-3 bg-[#232329] backdrop-blur-md p-3 rounded-md">
                <button
                    type="button"
                    onClick={() => selectTool("Rectangle")}
                    className="text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    <RectangleHorizontal className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => selectTool("Circle")}
                    className="text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    <Circle className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => selectTool("Line")}
                    className="text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    <MoveRight className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => selectTool("Pointer")}
                    className="text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    <Hand className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => selectTool("Text")}
                    className={`px-4 py-2 rounded-md active:scale-95 text-gray-50`}
                >
                    <Type className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => selectTool("Diamond")}
                    className="text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    <Diamond className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => selectTool("Image")}
                    className="text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    <ImageIcon className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => selectTool("Eraser")}
                    className="text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    <Eraser className="w-5 h-5" />
                </button>
            </div>

            {textInput && (
                <textarea
                    autoFocus
                    rows={1}
                    value={textInput.value}
                    onChange={(e) => {
                        const value = e.target.value;

                        setTextInput((prev) =>
                            prev ? { ...prev, value } : null
                        );
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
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
                    className="z-20 resize-none bg-transparent text-gray-300 border border-transparent outline-none p-0"
                />
            )}
        </div>
    );
}

export default Page;
