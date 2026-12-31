"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    Circle,
    Diamond,
    Eraser,
    Hand,
    Image as ImageIcon,
    Minus,
    MoveRight,
    Pencil,
    RectangleHorizontal,
    Type,
} from "lucide-react";
import {
    createShapeId,
    type Point,
    type Shape,
    type Tool,
} from "@/draw/types";

const DrawingCanvas = dynamic(
    () => import("@/draw/DrawingCanvas"),
    { ssr: false }
);

type TextInput = {
    id?: string;
    x: number;
    y: number;
    value: string;
};

type TextShape = Extract<Shape, { type: "text" }>;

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
    const [tool, setTool] = useState<Tool>("Pointer");
    const [toolSession, setToolSession] = useState(0);
    const [shapes, setShapes] = useState<Shape[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [textInput, setTextInput] = useState<TextInput | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    const textInputRef = useRef<TextInput | null>(null);
    const fileReaderRef = useRef<FileReader | null>(null);
    const pendingImageRef = useRef<HTMLImageElement | null>(null);

    useEffect(
        () => () => {
            const reader = fileReaderRef.current;
            if (reader) {
                reader.onload = null;
                reader.onerror = null;
                if (reader.readyState === FileReader.LOADING) {
                    reader.abort();
                }
            }

            const pendingImage = pendingImageRef.current;
            if (pendingImage) {
                pendingImage.onload = null;
                pendingImage.onerror = null;
                pendingImage.src = "";
            }
        },
        []
    );

    const setTextEditor = (next: TextInput | null) => {
        textInputRef.current = next;
        setTextInput(next);
    };

    const finishTextEditing = useCallback((input: TextInput | null) => {
        if (!input || textInputRef.current !== input) return;

        textInputRef.current = null;
        setTextInput(null);
        const value = input.value.trim();

        if (value) {
            setShapes((current) => {
                if (input.id) {
                    return current.map((shape) =>
                        shape.id === input.id && shape.type === "text"
                            ? { ...shape, text: value }
                            : shape
                    );
                }

                return [
                    ...current,
                    {
                        id: createShapeId(),
                        type: "text",
                        x: input.x,
                        y: input.y,
                        text: value,
                        color: "#ffffff",
                        fontSize: 18,
                        fontWeight: "normal",
                    },
                ];
            });
        }

        setTool("Pointer");
    }, []);

    const handleTextStart = useCallback(
        (point: Point, shape?: TextShape) => {
            setTextEditor({
                id: shape?.id,
                x: point.x,
                y: point.y,
                value: shape?.text ?? "",
            });
        },
        []
    );

    const selectTool = (nextTool: Tool) => {
        if (textInputRef.current) {
            finishTextEditing(textInputRef.current);
        }
        setToolSession((current) => current + 1);
        setSelectedId(null);
        setTool(nextTool);
    };

    const handleImageTool = () => {
        if (textInputRef.current) {
            finishTextEditing(textInputRef.current);
        }
        setToolSession((current) => current + 1);
        setSelectedId(null);
        setTool("Image");
        imageInputRef.current?.click();
    };

    const handleImageFile = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        setErrorMessage(null);

        if (!file.type.startsWith("image/")) {
            setErrorMessage("Choose a valid image file.");
            setTool("Pointer");
            return;
        }

        const reader = new FileReader();
        fileReaderRef.current = reader;
        reader.onerror = () => {
            fileReaderRef.current = null;
            reader.onload = null;
            reader.onerror = null;
            setErrorMessage("The image file could not be read.");
            setTool("Pointer");
        };
        reader.onload = () => {
            fileReaderRef.current = null;
            reader.onload = null;
            reader.onerror = null;
            if (typeof reader.result !== "string") {
                setErrorMessage("The image file could not be read.");
                setTool("Pointer");
                return;
            }

            const source = reader.result;
            const image = new window.Image();
            pendingImageRef.current = image;
            image.onerror = () => {
                pendingImageRef.current = null;
                image.onload = null;
                image.onerror = null;
                setErrorMessage("The selected image could not be loaded.");
                setTool("Pointer");
            };
            image.onload = () => {
                pendingImageRef.current = null;
                const scale = Math.min(
                    1,
                    600 / image.naturalWidth,
                    450 / image.naturalHeight
                );
                const width = image.naturalWidth * scale;
                const height = image.naturalHeight * scale;
                const shape: Shape = {
                    id: createShapeId(),
                    type: "image",
                    x: (window.innerWidth - width) / 2,
                    y: (window.innerHeight - height) / 2,
                    width,
                    height,
                    src: source,
                    color: "#ffffff",
                };

                setShapes((current) => [...current, shape]);
                setSelectedId(shape.id);
                setTool("Pointer");
                image.onload = null;
                image.onerror = null;
            };
            image.src = source;
        };
        reader.readAsDataURL(file);
    };

    const handleImageError = useCallback(() => {
        setErrorMessage("An image on the canvas could not be loaded.");
    }, []);

    return (
        <div
            className="
                relative h-screen w-full overflow-hidden
                bg-[#121212]
            "
        >
            <DrawingCanvas
                tool={tool}
                toolSession={toolSession}
                shapes={shapes}
                setShapes={setShapes}
                selectedId={selectedId}
                setSelectedId={setSelectedId}
                onTextStart={handleTextStart}
                onImageError={handleImageError}
            />

            <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageFile}
            />

            <div
                className="
                    absolute left-1/2 top-4 z-30
                    flex max-w-[calc(100%-2rem)] -translate-x-1/2
                    flex-wrap items-center justify-center gap-1.5
                    rounded-xl border border-white/10
                    bg-[#232329]/95 p-2
                    shadow-2xl shadow-black/30
                    backdrop-blur-xl
                "
            >
                <ToolButton
                    label="Rectangle"
                    active={tool === "Rectangle"}
                    onClick={() => selectTool("Rectangle")}
                >
                    <RectangleHorizontal
                        size={19}
                        strokeWidth={1.8}
                    />
                </ToolButton>

                <ToolButton
                    label="Circle"
                    active={tool === "Circle"}
                    onClick={() => selectTool("Circle")}
                >
                    <Circle size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Line"
                    active={tool === "Line"}
                    onClick={() => selectTool("Line")}
                >
                    <Minus size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Arrow"
                    active={tool === "Arrow"}
                    onClick={() => selectTool("Arrow")}
                >
                    <MoveRight size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Diamond"
                    active={tool === "Diamond"}
                    onClick={() => selectTool("Diamond")}
                >
                    <Diamond size={19} strokeWidth={1.8} />
                </ToolButton>

                <div className="mx-1 h-7 w-px bg-white/10" />

                <ToolButton
                    label="Text"
                    active={tool === "Text"}
                    onClick={() => selectTool("Text")}
                >
                    <Type size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Image"
                    active={tool === "Image"}
                    onClick={handleImageTool}
                >
                    <ImageIcon size={19} strokeWidth={1.8} />
                </ToolButton>

                <div className="mx-1 h-7 w-px bg-white/10" />

                <ToolButton
                    label="Pointer"
                    active={tool === "Pointer"}
                    onClick={() => selectTool("Pointer")}
                >
                    <Hand size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Eraser"
                    active={tool === "Eraser"}
                    onClick={() => selectTool("Eraser")}
                >
                    <Eraser size={19} strokeWidth={1.8} />
                </ToolButton>

                <ToolButton
                    label="Pencil"
                    active={tool === "Pencil"}
                    onClick={() => selectTool("Pencil")}
                >
                    <Pencil size={19} strokeWidth={1.8} />
                </ToolButton>
            </div>

            {errorMessage && (
                <div
                    role="alert"
                    className="
                        absolute left-1/2 top-20 z-30
                        -translate-x-1/2 rounded-lg
                        border border-red-400/30 bg-red-950/90
                        px-3 py-2 text-sm text-red-100
                    "
                >
                    {errorMessage}
                </div>
            )}

            {textInput && (
                <textarea
                    autoFocus
                    rows={1}
                    wrap="off"
                    value={textInput.value}
                    onChange={(event) =>
                        setTextEditor({
                            ...textInput,
                            value: event.target.value,
                        })
                    }
                    onKeyDown={(event) => {
                        if (
                            event.key === "Enter" &&
                            !event.shiftKey
                        ) {
                            event.preventDefault();
                            event.currentTarget.blur();
                        }

                        if (event.key === "Escape") {
                            event.preventDefault();
                            setTextEditor(null);
                            setTool("Pointer");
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
                        whiteSpace: "pre",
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
