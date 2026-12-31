"use client";
import { outline } from "./utils/outline";
import {
    cornerRadius,
    opacityOf,
    strokeProps,
    styleOf,
    textLayout,
} from "./utils/shapeStyles";

import { memo, useMemo, useCallback, useEffect, useState } from "react";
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
    hitWidth?: number;
    shape: DrawingShape;
    tool: Tool;
    registerNode: (id: string, node: Konva.Node | null) => void;
    onSelect: (id: string) => void;
    onDragEnd: (shape: DrawingShape, node: Konva.Node) => void;
    onTransformEnd: (shape: DrawingShape, node: Konva.Node) => void;
    onTextEdit: (shape: Extract<DrawingShape, { type: "text" }>) => void;
    onImageError: (id: string) => void;
};

function ShapeNode({
    hitWidth,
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

    const src = shape.type === "image" ? shape.src : undefined;
    const id = shape.id;
    useEffect(() => {
        if (!src) return;

        let isCurrent = true;
        const nextImage = new window.Image();

        nextImage.onload = () => {
            if (isCurrent) setImage(nextImage);
        };
        nextImage.onerror = () => {
            if (isCurrent) onImageError(id);
        };
        nextImage.src = src;

        return () => {
            isCurrent = false;
            nextImage.onload = null;
            nextImage.onerror = null;
            nextImage.src = "";
        };
    }, [src, id, onImageError]);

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
    const handleDragEnd = (event: Konva.KonvaEventObject<DragEvent>) =>
        onDragEnd(shape, event.target);
    const handleTransformEnd = (event: Konva.KonvaEventObject<Event>) =>
        onTransformEnd(shape, event.target);
    const handleTextDoubleClick = (
        event: Konva.KonvaEventObject<MouseEvent>
    ) => {
        if (tool === "Pointer" && shape.type === "text") {
            event.cancelBubble = true;
            onTextEdit(shape);
        }
    };

    const style = styleOf(shape);
    const radius =
        shape.type === "diamond" || shape.type === "rect"
            ? cornerRadius(style, shape.width, shape.height)
            : 0;
    const sceneFunc = useMemo(
        () => outline(shape, radius, style.roughness),
        [shape, radius, style.roughness]
    );
    const stroke = { ...strokeProps(style), sceneFunc };
    const commonProps = {
        opacity: opacityOf(style.opacity),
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
                cornerRadius={radius}
                {...stroke}
                fill={style.fill}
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
                {...stroke}
                fill={style.fill}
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
                {...stroke}
                hitStrokeWidth={hitWidth}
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
                {...stroke}
                fill={shape.color}

                pointerLength={14}
                pointerWidth={12}
                hitStrokeWidth={hitWidth}
                lineCap="round"
                lineJoin="round"
            />
        );
    }

    if (shape.type === "diamond") {
        return (
            <KonvaShape
                {...commonProps}
                {...stroke}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                fill={style.fill}
            />
        );
    }
    if (shape.type === "text") {
        const layout = textLayout(shape.text, style);
        return (
            <Text
                {...commonProps}
                x={shape.x}
                y={shape.y}
                text={shape.text}
                fontSize={shape.fontSize}
                fontFamily={layout.fontFamily}
                width={layout.width}
                wrap="none"
                align={style.align}
                fontStyle={layout.weight}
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
                {...stroke}
                lineCap="round"
                lineJoin="round"
                hitStrokeWidth={hitWidth}
            />
        );
    }

    return null;
}

export default memo(ShapeNode);
