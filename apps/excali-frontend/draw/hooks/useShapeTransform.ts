import { useRef, useEffect, useCallback } from "react";
import type Konva from "konva";
import type { Shape, SetShapes } from "../types";

export function useShapeTransform(
    shapes: Shape[],
    setShapes: SetShapes,
    selectedId: string | null
) {
    const transformerRef = useRef<Konva.Transformer>(null);
    const nodeRefs = useRef(new Map<string, Konva.Node>());
    useEffect(() => {
        const transformer = transformerRef.current;
        const selectedNode = selectedId
            ? nodeRefs.current.get(selectedId)
            : null;

        transformer?.nodes(selectedNode ? [selectedNode] : []);
        transformer?.getLayer()?.batchDraw();
    }, [selectedId, shapes]);

    const registerNode = useCallback(
        (id: string, node: Konva.Node | null) => {
            if (node) {
                nodeRefs.current.set(id, node);
                if (id === selectedId) {
                    transformerRef.current?.nodes([node]);
                    transformerRef.current?.getLayer()?.batchDraw();
                }
            } else {
                nodeRefs.current.delete(id);
            }
        },
        [selectedId]
    );

    const handleDragEnd = useCallback(
        (shape: Shape, node: Konva.Node) => {
            const deltaX =
                node.x() -
                (shape.type === "line" || shape.type === "arrow"
                    ? shape.x1
                    : shape.x);
            const deltaY =
                node.y() -
                (shape.type === "line" || shape.type === "arrow"
                    ? shape.y1
                    : shape.y);

            setShapes((current) =>
                current.map((item) => {
                    if (item.id !== shape.id) return item;

                    if (item.type === "line" || item.type === "arrow") {
                        return {
                            ...item,
                            x1: item.x1 + deltaX,
                            y1: item.y1 + deltaY,
                            x2: item.x2 + deltaX,
                            y2: item.y2 + deltaY,
                        };
                    }

                    return {
                        ...item,
                        x: item.x + deltaX,
                        y: item.y + deltaY,
                    };
                })
            );
        },
        [setShapes]
    );

    const handleTransformEnd = useCallback(
        (shape: Shape, node: Konva.Node) => {
            const scaleX = node.scaleX();
            const scaleY = node.scaleY();
            node.scaleX(1);
            node.scaleY(1);

            setShapes((current) =>
                current.map((item) => {
                    if (item.id !== shape.id) return item;

                    if (item.type === "pencil") {
                        // Bake Konva's scale into alternating X and Y offsets.
                        return {
                            ...item,
                            x: node.x(),
                            y: node.y(),
                            points: item.points.map(
                                (value, index) =>
                                    value * (index % 2 === 0 ? scaleX : scaleY)
                            ),
                        };
                    }

                    if (item.type === "line" || item.type === "arrow") {
                        const dx = item.x2 - item.x1;
                        const dy = item.y2 - item.y1;

                        return {
                            ...item,
                            x1: node.x(),
                            y1: node.y(),
                            x2: node.x() + dx * scaleX,
                            y2: node.y() + dy * scaleY,
                        };
                    }

                    if (item.type === "circle") {
                        return {
                            ...item,
                            x: node.x(),
                            y: node.y(),
                            width: Math.max(4, item.width * scaleX),
                            height: Math.max(4, item.height * scaleY),
                        };
                    }

                    if (item.type === "text") {
                        return {
                            ...item,
                            x: node.x(),
                            y: node.y(),
                            fontSize: Math.max(8, item.fontSize * scaleY),
                        };
                    }

                    return {
                        ...item,
                        x: node.x(),
                        y: node.y(),
                        width: Math.max(4, node.width() * scaleX),
                        height: Math.max(4, node.height() * scaleY),
                    };
                })
            );
        },
        [setShapes]
    );

    return {
        transformerRef,
        nodeRefs,
        registerNode,
        handleDragEnd,
        handleTransformEnd,
    };
}
