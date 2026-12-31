"use client";

import "@/draw/canvas.css";
import PropertiesPanel from "@/draw/components/properties/PropertiesPanel";
import ThemeToggle, { useTheme } from "@/draw/components/ThemeToggle";
import EditControls from "@/draw/components/EditControls";
import { useParams } from "next/navigation";
import { useRoomDrawing } from "@/draw/hooks/useRoomDrawing";
import { useCanvasActions } from "@/draw/hooks/useCanvasActions";
import { useSelection } from "@/draw/hooks/useSelection";
import { useKeyboardShortcuts } from "@/draw/hooks/useKeyboardShortcuts";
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
    const { roomId } = useParams<{ roomId: string }>();
    return <RoomEditor key={roomId} roomId={roomId} />;
}

function RoomEditor({ roomId }: { roomId: string }) {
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
    const { history, storageError } = useRoomDrawing(roomId);
    const { shapes, setShapes } = history;
    const selection = useSelection();
    const { setIds } = selection;
    const { theme, toggle } = useTheme();
    const controls = useShapeStyle(
        tool,
        theme,
        shapes,
        selection.ids,
        setShapes
    );
    const { style } = controls;
    // Load both weights before the editor or a Konva text node measures Caveat.
    const [fontReady, setFontReady] = useState(false);
    useEffect(() => {
        let active = true;
        Promise.allSettled([
            document.fonts.load('400 18px "Caveat"'),
            document.fonts.load('700 18px "Caveat"'),
        ]).then(() => {
            if (active) setFontReady(true); // Fall back to the system cursive stack on failure.
        });
        return () => {
            active = false;
        };
    }, []);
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

    // Only a successful creation consumes a drawing tool.
    function completeShape(shape: Shape) {
        setShapes((current) => [...current, shape]);
        setIds(shape.type === "image" ? [shape.id] : []);
        setToolSession((current) => current + 1);
        setTool("Pointer");
    }

    function finishTextEditing(input: TextInput | null) {
        if (!input || textInputRef.current !== input) return;

        textInputRef.current = null;
        setTextInput(null);
        const value = input.value.trim();

        if (!value) return;
        if (input.id) {
            setShapes((current) =>
                current.map((shape) =>
                    shape.id === input.id && shape.type === "text"
                        ? { ...shape, text: value }
                        : shape
                )
            );
            return;
        }
        completeShape(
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
            )
        );
    }

    const handleTextStart = useCallback(
        (point: Point, shape?: TextShape) => {
            setIds(shape ? [shape.id] : []);
            setTextEditor({
                id: shape?.id,
                x: point.x,
                y: point.y,
                value: shape?.text ?? "",
            });
        },
        [setIds]
    );

    const selectTool = (nextTool: Tool) => {
        if (textInputRef.current) {
            finishTextEditing(textInputRef.current);
        }
        setToolSession((current) => current + 1);
        selection.clear();
        setTool(nextTool);
    };

    const actions = useCanvasActions(history, selection, viewport.scale, () => {
        interruptRef.current?.();
        selectTool("Pointer");
    });
    useKeyboardShortcuts(selection, setShapes, textInput !== null, actions);

    const handleImageTool = () => {
        selectTool("Image");
        imageInputRef.current?.click();
    };

    const handleImageFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        setErrorMessage(null);

        if (!file.type.startsWith("image/")) {
            setErrorMessage("Choose a valid image file.");
            return;
        }

        const reader = new FileReader();
        fileReaderRef.current = reader;
        reader.onerror = () => {
            fileReaderRef.current = null;
            reader.onload = null;
            reader.onerror = null;
            setErrorMessage("The image file could not be read.");
        };
        reader.onload = () => {
            fileReaderRef.current = null;
            reader.onload = null;
            reader.onerror = null;
            if (typeof reader.result !== "string") {
                setErrorMessage("The image file could not be read.");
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

                completeShape(shape);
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
        <div
            className="drawing-app"
            onPointerDownCapture={history.beginGesture}
            data-theme={theme}
        >
            <div
                ref={containerRef}
                onMouseDownCapture={finishOnCanvas}
                onTouchStartCapture={finishOnCanvas}
                className="absolute inset-0 touch-none"
                style={{ cursor }}
            >
                {fontReady && (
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
                        selection={selection}
                        onComplete={completeShape}
                        onTextStart={handleTextStart}
                        onImageError={handleImageError}
                    />
                )}
            </div>
            {!textInput && <EditControls actions={actions} />}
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
            {(errorMessage || (fontReady && storageError)) && (
                <div
                    role="alert"
                    className="
                        absolute left-1/2 top-20 z-30
                        -translate-x-1/2 rounded-lg
                        border border-red-400/30 bg-red-950/90
                        px-3 py-2 text-sm text-red-100
                    "
                >
                    {errorMessage ?? storageError}
                </div>
            )}

            {textInput && fontReady && (
                <TextEditor
                    style={style}
                    viewport={viewport}
                    textInput={textInput}
                    setTextEditor={setTextEditor}
                    finishTextEditing={finishTextEditing}
                    onCancel={() => {
                        setTextEditor(null);
                    }}
                />
            )}
        </div>
    );
}
