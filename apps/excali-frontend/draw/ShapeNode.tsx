"use client";

import { useCallback, useEffect, useState } from "react";
import Konva from "konva";
import {
    Arrow,
    Ellipse,
    Image as KonvaImage,
    Line,
    Rect,
    Shape as KonvaShape,
    Text,
} from "react-konva";
import type { Shape as DrawingShape, Tool } from "./types";

type Props = {
    shape: DrawingShape;
    tool: Tool;
    registerNode: (id: string, node: Konva.Node | null) => void;
    onSelect: (id: string) => void;
    onDragEnd: (shape: DrawingShape, node: Konva.Node) => void;
    onTransformEnd: (shape: DrawingShape, node: Konva.Node) => void;
    onTextEdit: (shape: Extract<DrawingShape, { type: "text" }>) => void;
    onImageError: (id: string) => void;
};

export default function ShapeNode({
    shape,
    tool,
    registerNode,
    onSelect,
    onDragEnd,
    onTransformEnd,
    onTextEdit,
    onImageError,
}: Props) {
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const nodeRef = useCallback(
        (node: Konva.Node | null) => registerNode(shape.id, node),
        [registerNode, shape.id]
    );

    useEffect(() => {
        if (shape.type !== "image") return;

        let isCurrent = true;
        const nextImage = new window.Image();

        nextImage.onload = () => {
            if (isCurrent) setImage(nextImage);
        };
        nextImage.onerror = () => {
            if (isCurrent) onImageError(shape.id);
        };
        nextImage.src = shape.src;

        return () => {
            isCurrent = false;
            nextImage.onload = null;
            nextImage.onerror = null;
            nextImage.src = "";
        };
    }, [shape, onImageError]);

    const handleSelect = (event: Konva.KonvaEventObject<MouseEvent>) => {
        if (tool === "Pointer") {
            event.cancelBubble = true;
            onSelect(shape.id);
        }
    };
    const handleTap = (event: Konva.KonvaEventObject<TouchEvent>) => {
        if (tool === "Pointer") {
            event.cancelBubble = true;
            onSelect(shape.id);
        }
    };
    const handleDragEnd = (
        event: Konva.KonvaEventObject<DragEvent>
    ) => onDragEnd(shape, event.target);
    const handleTransformEnd = (
        event: Konva.KonvaEventObject<Event>
    ) => onTransformEnd(shape, event.target);
    const handleTextDoubleClick = (
        event: Konva.KonvaEventObject<MouseEvent>
    ) => {
        if (tool === "Pointer" && shape.type === "text") {
            event.cancelBubble = true;
            onTextEdit(shape);
        }
    };

    const commonProps = {
        id: shape.id,
        ref: nodeRef,
        draggable: tool === "Pointer",
        onClick: handleSelect,
        onTap: handleTap,
        onDragEnd: handleDragEnd,
        onTransformEnd: handleTransformEnd,
    };

    if (shape.type === "rect") {
        return (
            <Rect
                {...commonProps}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                cornerRadius={Math.min(
                    12,
                    shape.width / 2,
                    shape.height / 2
                )}
                stroke={shape.color}
                strokeWidth={2}
                fill="rgba(0, 0, 0, 0)"
            />
        );
    }

    if (shape.type === "circle") {
        return (
            <Ellipse
                {...commonProps}
                x={shape.x}
                y={shape.y}
                radiusX={shape.width / 2}
                radiusY={shape.height / 2}
                stroke={shape.color}
                strokeWidth={2}
                fill="rgba(0, 0, 0, 0)"
            />
        );
    }

    if (shape.type === "line") {
        return (
            <Line
                {...commonProps}
                x={shape.x1}
                y={shape.y1}
                points={[0, 0, shape.x2 - shape.x1, shape.y2 - shape.y1]}
                stroke={shape.color}
                strokeWidth={shape.strokeWidth}
                hitStrokeWidth={16}
                lineCap="round"
                lineJoin="round"
            />
        );
    }

    if (shape.type === "arrow") {
        return (
            <Arrow
                {...commonProps}
                x={shape.x1}
                y={shape.y1}
                points={[0, 0, shape.x2 - shape.x1, shape.y2 - shape.y1]}
                stroke={shape.color}
                fill={shape.color}
                strokeWidth={shape.strokeWidth}
                pointerLength={14}
                pointerWidth={12}
                hitStrokeWidth={16}
                lineCap="round"
                lineJoin="round"
            />
        );
    }

    if (shape.type === "diamond") {
        const centerX = shape.width / 2;
        const centerY = shape.height / 2;
        const corners = [
            { x: centerX, y: 0 },
            { x: shape.width, y: centerY },
            { x: centerX, y: shape.height },
            { x: 0, y: centerY },
        ];
        const roundedCorners = corners.map((corner, index) => {
            const previous =
                corners[(index + corners.length - 1) % corners.length];
            const next = corners[(index + 1) % corners.length];
            const pointToward = (target: { x: number; y: number }) => {
                const dx = target.x - corner.x;
                const dy = target.y - corner.y;
                const length = Math.hypot(dx, dy);
                if (length === 0) return { ...corner };
                const distance = Math.min(10, length / 4);

                return {
                    x: corner.x + (dx / length) * distance,
                    y: corner.y + (dy / length) * distance,
                };
            };

            return {
                before: pointToward(previous),
                after: pointToward(next),
            };
        });

        return (
            <KonvaShape
                {...commonProps}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                stroke={shape.color}
                strokeWidth={2}
                fill="rgba(0, 0, 0, 0)"
                sceneFunc={(context, node) => {
                    context.beginPath();
                    context.moveTo(
                        roundedCorners[0].after.x,
                        roundedCorners[0].after.y
                    );

                    for (let index = 1; index <= corners.length; index++) {
                        const cornerIndex = index % corners.length;
                        const roundedCorner =
                            roundedCorners[cornerIndex];
                        const corner = corners[cornerIndex];

                        context.lineTo(
                            roundedCorner.before.x,
                            roundedCorner.before.y
                        );
                        context.quadraticCurveTo(
                            corner.x,
                            corner.y,
                            roundedCorner.after.x,
                            roundedCorner.after.y
                        );
                    }

                    context.closePath();
                    context.fillStrokeShape(node);
                }}
            />
        );
    }

    if (shape.type === "text") {
        return (
            <Text
                {...commonProps}
                x={shape.x}
                y={shape.y}
                text={shape.text}
                fontSize={shape.fontSize}
                fontFamily="sans-serif"
                fontStyle={
                    shape.fontWeight === "normal"
                        ? "normal"
                        : "bold"
                }
                fill={shape.color}
                onDblClick={handleTextDoubleClick}
                onDblTap={() => {
                    if (tool === "Pointer") onTextEdit(shape);
                }}
            />
        );
    }

    if (shape.type === "image" && image) {
        return (
            <KonvaImage
                {...commonProps}
                image={image}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
            />
        );
    }

    if (shape.type === "pencil") {
        return (
            <Line
                {...commonProps}
                x={shape.x}
                y={shape.y}
                points={shape.points}
                stroke={shape.color}
                strokeWidth={shape.strokeWidth}
                lineCap="round"
                lineJoin="round"
                hitStrokeWidth={16}
            />
        );
    }

    return null;
}
