"use client";

import { useState, useRef, useLayoutEffect, useCallback } from "react";
import Konva from "konva";
import { Layer, Stage, Transformer } from "react-konva";
import ShapeNode from "./ShapeNode";
import type { Point, Shape, Tool, Style, SetShapes } from "./types";

import {
    SelectionMarquee,
    EndpointHandles,
} from "./components/SelectionOverlay";
import type { Selection } from "./hooks/useSelection";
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
    selection: Selection;
    onComplete: (shape: Shape) => void;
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
    selection,
    onComplete,
    onTextStart,
    onImageError,
}: Props) {
    const { ids, cancelMarquee } = selection;
    const [draggingSegment, setDraggingSegment] = useState(false);
    const stageRef = useRef<Konva.Stage>(null);

    const {
        transformerRef,
        nodeRefs,
        registerNode,
        handleDragEnd,
        handleTransformEnd,
    } = useShapeTransform(shapes, setShapes, ids, editingId);
    const drawing = useDrawing(tool, toolSession, onComplete, drawingStyle);
    const eraser = useEraser(
        stageRef,
        nodeRefs,
        shapes,
        setShapes,
        selection.setIds,
        viewport
    );

    const pressedNode = useRef<Konva.Node | null>(null);
    const pendingText = useRef(false);
    const cancelDrawing = drawing.cancel;
    const cancelErase = eraser.cancel;
    useLayoutEffect(() => {
        interruptRef.current = () => {
            pendingText.current = false;
            cancelMarquee();
            cancelDrawing();
            cancelErase();
            const transformer = transformerRef.current;
            if (transformer?.isTransforming()) transformer.stopTransform();
            pressedNode.current?.stopDrag();
            transformer?.nodes().forEach((node) => {
                if (node.isDragging()) node.stopDrag();
            });
            if (transformer?.isDragging()) transformer.stopDrag();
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
        cancelMarquee,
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
            if (target === stageRef.current) selection.start(point);
            else if (
                !shift &&
                nodeRefs.current.has(target.id()) &&
                !ids.includes(target.id())
            )
                selection.select(target.id());
            return;
        }
        if (tool === "Eraser") return eraser.start(point, touch);
        if (tool === "Text") {
            pendingText.current = true;
            return;
        }
        if (tool === "Image" || tool === "Hand") return;
        selection.clear();
        drawing.startAt(point, shift);
    }

    function updateInteraction(shift = false) {
        const point = getPointer();
        if (!point) return;
        if (tool === "Pointer") selection.update(point, viewport.scale);
        else if (tool === "Eraser") eraser.move(point);
        else drawing.updateAt(point, shift);
    }

    function finishInteraction(shift = false) {
        pressedNode.current = null;
        const point = getPointer();
        if (!point) return;
        if (tool === "Pointer")
            selection.finish(point, viewport.scale, nodeRefs.current);
        else if (tool === "Text" && pendingText.current) {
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
    const selected = shapes.filter((shape) => ids.includes(shape.id));
    const single = selected.length === 1 ? selected[0] : undefined;
    const segment =
        single?.type === "line" || single?.type === "arrow" ? single : null;
    const showSelection =
        tool === "Pointer" && !editingId && !selection.marquee;
    const keepRatio = selected.some(
        (shape) => shape.type === "image" || shape.type === "text"
    );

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
            onDragStart={(event) => {
                if (segment && event.target.id() === segment.id)
                    setDraggingSegment(true);
            }}
            onDragEnd={() => setDraggingSegment(false)}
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
                            onSelect={selection.select}
                            onDragEnd={handleDragEnd}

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
                {selection.marquee && (
                    <SelectionMarquee
                        box={selection.marquee}
                        scale={viewport.scale}
                    />
                )}
                {showSelection && segment && !draggingSegment && (
                    <EndpointHandles
                        shape={segment}
                        scale={viewport.scale}
                        setShapes={setShapes}
                    />
                )}
                {showSelection && !segment && selected.length > 0 && (
                    <Transformer
                        ref={transformerRef}
                        rotateEnabled={false}
                        flipEnabled={false}
                        onTransformEnd={handleTransformEnd}
                        keepRatio={keepRatio}
                        enabledAnchors={
                            keepRatio
                                ? [
                                      "top-left",
                                      "top-right",
                                      "bottom-left",
                                      "bottom-right",
                                  ]
                                : undefined
                        }
                        boundBoxFunc={(oldBox, newBox) => {
                            // A straight pencil stroke can be only 2px tall or wide.
                            const minimumWorldSize =
                                single?.type === "pencil"
                                    ? single.strokeWidth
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
