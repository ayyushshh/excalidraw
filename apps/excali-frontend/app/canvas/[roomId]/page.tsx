"use client";

import "@/draw/canvas.css";
import PropertiesPanel from "@/draw/components/properties/PropertiesPanel";
import ThemeToggle, { useTheme } from "@/draw/components/ThemeToggle";
import { useShapeStyle } from "@/draw/hooks/useShapeStyle";
import { applyStyle } from "@/draw/utils/shapeStyles";
import dynamic from "next/dynamic";
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import { useCanvasSize } from "@/draw/hooks/useCanvasSize";
import { useViewport } from "@/draw/hooks/useViewport";
import { screenCenter, screenToWorld } from "@/draw/utils/coordinates";
import ZoomControls from "@/draw/components/ZoomControls";
import Toolbar from "@/draw/components/Toolbar";
import TextEditor, { type TextInput } from "@/draw/components/TextEditor";
import { createShapeId, type Point, type Shape, type Tool } from "@/draw/types";

const DrawingCanvas = dynamic(() => import("@/draw/DrawingCanvas"), {
    ssr: false,
});

type TextShape = Extract<Shape, { type: "text" }>;

export default function Page() {
    const [tool, setTool] = useState<Tool>("Pointer");
    const [toolSession, setToolSession] = useState(0);
    const { size, containerRef } = useCanvasSize();
    const { viewport, zoom, reset, interruptRef, cursor } = useViewport(
        containerRef,
        tool,
        toolSession
    );
    // File decoding is asynchronous. Use the visible center at completion.
    const imageCenter = useRef<Point>({ x: 0, y: 0 });
    useLayoutEffect(() => {
        imageCenter.current = screenToWorld(screenCenter(size), viewport);
    }, [size, viewport]);
    const [shapes, setShapes] = useState<Shape[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const { theme, toggle } = useTheme();
    const controls = useShapeStyle(tool, theme, shapes, selectedId, setShapes);
    const { style } = controls;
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

    function finishTextEditing(input: TextInput | null) {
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
                    applyStyle(
                        {
                            id: createShapeId(),
                            type: "text",
                            x: input.x,
                            y: input.y,
                            text: value,
                            color: style.color,
                            fontSize: style.fontSize,
                            fontWeight: style.fontWeight,
                        },
                        style
                    ),
                ];
            });
        }

        setTool("Pointer");
    }

    const handleTextStart = useCallback((point: Point, shape?: TextShape) => {
        setSelectedId(shape?.id ?? null);
        setTextEditor({
            id: shape?.id,
            x: point.x,
            y: point.y,
            value: shape?.text ?? "",
        });
    }, []);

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

    const handleImageFile = (event: React.ChangeEvent<HTMLInputElement>) => {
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
                    x: imageCenter.current.x - width / 2,
                    y: imageCenter.current.y - height / 2,
                    width,
                    height,
                    src: source,
                    opacity: 100,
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

    // Property controls can take focus without committing a half-written label.
    function finishOnCanvas(event: React.SyntheticEvent) {
        if (!textInputRef.current) return;
        event.stopPropagation();
        finishTextEditing(textInputRef.current);
    }
    return (
        <div className="drawing-app" data-theme={theme}>
            <div
                ref={containerRef}
                onMouseDownCapture={finishOnCanvas}
                onTouchStartCapture={finishOnCanvas}
                className="absolute inset-0 touch-none"
                style={{ cursor }}
            >
                <DrawingCanvas
                    drawingStyle={style}
                    size={size}
                    viewport={viewport}
                    interruptRef={interruptRef}
                    editingId={textInput?.id}
                    tool={tool}
                    toolSession={toolSession}
                    shapes={shapes}
                    setShapes={setShapes}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                    onTextStart={handleTextStart}
                    onImageError={handleImageError}
                />
            </div>
            <ThemeToggle theme={theme} toggle={toggle} />
            <PropertiesPanel controls={controls} theme={theme} />
            <ZoomControls scale={viewport.scale} zoom={zoom} reset={reset} />

            <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageFile}
            />

            <Toolbar
                tool={tool}
                selectTool={selectTool}
                handleImageTool={handleImageTool}
            />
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
                <TextEditor
                    style={style}
                    viewport={viewport}
                    textInput={textInput}
                    setTextEditor={setTextEditor}
                    finishTextEditing={finishTextEditing}
                    onCancel={() => {
                        setTextEditor(null);
                        setTool("Pointer");
                    }}
                />
            )}
        </div>
    );
}
