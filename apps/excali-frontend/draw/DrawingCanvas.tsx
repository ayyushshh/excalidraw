"use client";

import { useRef, useLayoutEffect, useCallback } from "react";
import Konva from "konva";
import { Layer, Stage, Transformer } from "react-konva";
import ShapeNode from "./ShapeNode";
import type {
    Point,
    Shape,
    Tool,
    Style,
    SetShapes,
    SetSelection,
} from "./types";

import { useDrawing } from "./hooks/useDrawing";
import { screenToWorld, type Viewport } from "./utils/coordinates";
import { useEraser } from "./hooks/useEraser";
import { useShapeTransform } from "./hooks/useShapeTransform";

type TextShape = Extract<Shape, { type: "text" }>;

type Props = {
    drawingStyle: Style;
    viewport: Viewport;
    size: { width: number; height: number };
    interruptRef: React.RefObject<(() => void) | null>;
    editingId?: string;
    tool: Tool;
    toolSession: number;
    shapes: Shape[];
    setShapes: SetShapes;
    selectedId: string | null;
    setSelectedId: SetSelection;
    onTextStart: (point: Point, shape?: TextShape) => void;
    onImageError: (id: string) => void;
};

export default function DrawingCanvas({
    drawingStyle,
    viewport,
    size,
    interruptRef,
    editingId,
    tool,
    toolSession,
    shapes,
    setShapes,
    selectedId,
    setSelectedId,
    onTextStart,
    onImageError,
}: Props) {
    const stageRef = useRef<Konva.Stage>(null);

    const {
        transformerRef,
        nodeRefs,
        registerNode,
        handleDragEnd,
        handleTransformEnd,
    } = useShapeTransform(shapes, setShapes, selectedId);
    const drawing = useDrawing(tool, toolSession, setShapes, drawingStyle);
    const eraser = useEraser(
        stageRef,
        nodeRefs,
        shapes,
        setShapes,
        setSelectedId,
        viewport
    );

    const pressedNode = useRef<Konva.Node | null>(null);
    const pendingText = useRef(false);
    const cancelDrawing = drawing.cancel;
    const cancelErase = eraser.cancel;
    useLayoutEffect(() => {
        interruptRef.current = () => {
            pendingText.current = false;
            cancelDrawing();
            cancelErase();
            const transformer = transformerRef.current;
            if (transformer?.isTransforming()) transformer.stopTransform();
            pressedNode.current?.stopDrag();
            pressedNode.current = null;
        };
        return () => {
            interruptRef.current = null;
            pendingText.current = false;
            pressedNode.current = null;
            cancelErase();
        };
    }, [
        tool,
        toolSession,
        cancelDrawing,
        cancelErase,
        interruptRef,
        transformerRef,
    ]);

    // Konva already subtracts the container offset. Undo only Stage translation and scale.
    function getPointer() {
        const screen = stageRef.current?.getPointerPosition();
        return screen ? screenToWorld(screen, viewport) : null;
    }

    function startInteraction(
        target: Konva.Node,
        shift = false,
        touch = false
    ) {
        const point = getPointer();
        if (!point) return;
        if (tool === "Pointer") {
            pressedNode.current = target;
            if (target === stageRef.current) setSelectedId(null);
            return;
        }
        if (tool === "Eraser") return eraser.start(point, touch);
        if (tool === "Text") {
            pendingText.current = true;
            return;
        }
        if (tool === "Image" || tool === "Hand") return;
        setSelectedId(null);
        drawing.startAt(point, shift);
    }

    function updateInteraction(shift = false) {
        const point = getPointer();
        if (!point) return;
        if (tool === "Eraser") eraser.move(point);
        else drawing.updateAt(point, shift);
    }

    function finishInteraction(shift = false) {
        pressedNode.current = null;
        const point = getPointer();
        if (!point) return;
        if (tool === "Text" && pendingText.current) {
            pendingText.current = false;
            onTextStart(point);
        } else if (tool === "Eraser") eraser.finish(point);
        else drawing.finishAt(point, shift);
    }

    const editText = useCallback(
        (shape: TextShape) => onTextStart({ x: shape.x, y: shape.y }, shape),
        [onTextStart]
    );
    const renderedShapes = drawing.draft ? [...shapes, drawing.draft] : shapes;
    const selectedShape = shapes.find((shape) => shape.id === selectedId);
    const canTransform =
        tool === "Pointer" &&
        selectedShape !== undefined &&
        selectedId !== editingId;

    if (!size.width || !size.height) return null;
    return (
        <Stage
            ref={stageRef}
            width={size.width}
            height={size.height}
            x={viewport.x}
            y={viewport.y}
            scaleX={viewport.scale}
            scaleY={viewport.scale}
            onMouseDown={(event) =>
                startInteraction(event.target, event.evt.shiftKey)
            }
            onMouseMove={(event) => updateInteraction(event.evt.shiftKey)}
            onMouseUp={(event) => finishInteraction(event.evt.shiftKey)}
            onTouchStart={(event) => {
                event.evt.preventDefault();
                startInteraction(event.target, false, true);
            }}
            onTouchMove={() => updateInteraction()}
            onTouchEnd={() => finishInteraction()}
        >
            <Layer>
                {renderedShapes.map((shape) =>
                    shape.id === editingId ? null : (
                        <ShapeNode
                            key={shape.id}
                            shape={shape}
                            tool={tool}
                            registerNode={registerNode}
                            onSelect={setSelectedId}
                            onDragEnd={handleDragEnd}
                            onTransformEnd={handleTransformEnd}
                            onTextEdit={editText}
                            hitWidth={
                                shape.type === "pencil" ||
                                shape.type === "arrow" ||
                                shape.type === "line"
                                    ? Math.max(
                                          shape.strokeWidth,
                                          16 / viewport.scale
                                      )
                                    : undefined
                            }
                            onImageError={onImageError}
                        />
                    )
                )}
                {canTransform && (
                    <Transformer
                        ref={transformerRef}
                        rotateEnabled={false}
                        flipEnabled={false}
                        keepRatio={
                            selectedShape.type === "image" ||
                            selectedShape.type === "text"
                        }
                        boundBoxFunc={(oldBox, newBox) => {
                            // A straight pencil stroke can be only 2px tall or wide.
                            const minimumWorldSize =
                                selectedShape.type === "pencil"
                                    ? selectedShape.strokeWidth
                                    : 4;
                            // Transformer boxes are in absolute screen pixels.
                            const minimum = minimumWorldSize * viewport.scale;
                            return newBox.width < minimum ||
                                newBox.height < minimum
                                ? oldBox
                                : newBox;
                        }}
                    />
                )}
            </Layer>
        </Stage>
    );
}
