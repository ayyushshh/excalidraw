"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import Konva from "konva";
import { Layer, Stage, Transformer } from "react-konva";
import ShapeNode from "./ShapeNode";
import {
    createShapeId,
    type Point,
    type Shape,
    type Tool,
} from "./types";

type TextShape = Extract<Shape, { type: "text" }>;

type Props = {
    tool: Tool;
    toolSession: number;
    shapes: Shape[];
    setShapes: React.Dispatch<React.SetStateAction<Shape[]>>;
    selectedId: string | null;
    setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
    onTextStart: (point: Point, shape?: TextShape) => void;
    onImageError: (id: string) => void;
};

type DrawingState = {
    id: string;
    start: Point;
    pencilPoints: number[];
};

type DraftState = {
    toolSession: number;
    shape: Shape;
};

function normalizeBox(start: Point, end: Point) {
    return {
        x: Math.min(start.x, end.x),
        y: Math.min(start.y, end.y),
        width: Math.abs(end.x - start.x),
        height: Math.abs(end.y - start.y),
    };
}

function updateDraft(
    tool: Tool,
    drawing: DrawingState,
    end: Point,
    constrainCircle: boolean
): Shape | null {
    const { id, start, pencilPoints } = drawing;

    if (tool === "Pencil") {
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        // Mouse up can repeat the last move. Keep only distinct neighbors.
        if (pencilPoints.at(-2) !== dx || pencilPoints.at(-1) !== dy) {
            pencilPoints.push(dx, dy);
        }

        return {
            id,
            type: "pencil",
            ...start,
            // Only the ref is mutable. React gets a snapshot for each frame.
            points: [...pencilPoints],
            strokeWidth: 2,
            color: "#c2255c",
        };
    }

    const box = normalizeBox(start, end);

    if (tool === "Rectangle") {
        return {
            id,
            type: "rect",
            ...box,
            color: "#c2255c",
        };
    }

    if (tool === "Diamond") {
        return {
            id,
            type: "diamond",
            ...box,
            color: "#c2255c",
        };
    }

    if (tool === "Circle") {
        let width = box.width;
        let height = box.height;

        if (constrainCircle) {
            const size = Math.max(width, height);
            width = size;
            height = size;
        }

        const directionX = Math.sign(end.x - start.x) || 1;
        const directionY = Math.sign(end.y - start.y) || 1;
        const circleBox = normalizeBox(start, {
            x: start.x + directionX * width,
            y: start.y + directionY * height,
        });

        return {
            id,
            type: "circle",
            x: circleBox.x + circleBox.width / 2,
            y: circleBox.y + circleBox.height / 2,
            width: circleBox.width,
            height: circleBox.height,
            color: "#c2255c",
        };
    }

    if (tool === "Line" || tool === "Arrow") {
        return {
            id,
            type: tool === "Line" ? "line" : "arrow",
            x1: start.x,
            y1: start.y,
            x2: end.x,
            y2: end.y,
            strokeWidth: 2,
            color: "#c2255c",
        };
    }

    return null;
}

function isDrawableShape(shape: Shape) {
    if (shape.type === "pencil") {
        return shape.points.length >= 4;
    }

    if (shape.type === "line" || shape.type === "arrow") {
        return Math.hypot(
            shape.x2 - shape.x1,
            shape.y2 - shape.y1
        ) >= 3;
    }

    if (
        shape.type === "rect" ||
        shape.type === "circle" ||
        shape.type === "diamond"
    ) {
        return shape.width >= 3 || shape.height >= 3;
    }

    return true;
}

export default function DrawingCanvas({
    tool,
    toolSession,
    shapes,
    setShapes,
    selectedId,
    setSelectedId,
    onTextStart,
    onImageError,
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<Konva.Stage>(null);
    const transformerRef = useRef<Konva.Transformer>(null);
    const nodeRefs = useRef(new Map<string, Konva.Node>());
    const drawingRef = useRef<DrawingState | null>(null);
    const erasingRef = useRef(false);
    const lastErasePointRef = useRef<Point | null>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [draft, setDraft] = useState<DraftState | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const measure = () => {
            const bounds = container.getBoundingClientRect();
            setSize({
                width: Math.round(bounds.width),
                height: Math.round(bounds.height),
            });
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(container);
        window.addEventListener("resize", measure);

        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, []);

    useEffect(() => {
        drawingRef.current = null;
        erasingRef.current = false;
        lastErasePointRef.current = null;
    }, [tool, toolSession]);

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

    const getPointer = useCallback((): Point | null => {
        const position = stageRef.current?.getPointerPosition();
        return position ? { x: position.x, y: position.y } : null;
    }, []);

    const eraseSegment = useCallback(
        (start: Point, end: Point) => {
            const stage = stageRef.current;
            if (!stage) return;

            const distance = Math.hypot(
                end.x - start.x,
                end.y - start.y
            );
            // Sample more closely than the 16px hit stroke, even on fast swipes.
            const steps = Math.max(1, Math.ceil(distance / 4));
            const hitIds = new Set<string>();

            for (let step = 0; step <= steps; step++) {
                const progress = step / steps;
                const point = {
                    x: start.x + (end.x - start.x) * progress,
                    y: start.y + (end.y - start.y) * progress,
                };

                stage.getAllIntersections(point).forEach((node) => {
                    const id = node.id();
                    if (nodeRefs.current.has(id)) hitIds.add(id);
                });

                shapes.forEach((shape) => {
                    const node = nodeRefs.current.get(shape.id);
                    if (!node) return;

                    if (shape.type === "circle") {
                        const radiusX = shape.width / 2 + 6;
                        const radiusY = shape.height / 2 + 6;
                        const offsetX = point.x - shape.x;
                        const offsetY = point.y - shape.y;

                        if (
                            radiusX > 0 &&
                            radiusY > 0 &&
                            (offsetX * offsetX) / (radiusX * radiusX) +
                                (offsetY * offsetY) / (radiusY * radiusY) <=
                                1
                        ) {
                            hitIds.add(shape.id);
                        }
                        return;
                    }

                    if (
                        shape.type === "rect" ||
                        shape.type === "diamond" ||
                        shape.type === "text" ||
                        shape.type === "image"
                    ) {
                        const bounds = node.getClientRect();

                        if (
                            point.x >= bounds.x - 6 &&
                            point.x <= bounds.x + bounds.width + 6 &&
                            point.y >= bounds.y - 6 &&
                            point.y <= bounds.y + bounds.height + 6
                        ) {
                            hitIds.add(shape.id);
                        }
                    }
                });
            }

            if (hitIds.size > 0) {
                setShapes((current) =>
                    current.filter((shape) => !hitIds.has(shape.id))
                );
                setSelectedId((current) =>
                    current && hitIds.has(current) ? null : current
                );
            }
        },
        [setSelectedId, setShapes, shapes]
    );

    const startAt = useCallback(
        (point: Point, isEmpty: boolean, constrainCircle: boolean) => {
            if (tool === "Pointer") {
                if (isEmpty) setSelectedId(null);
                return;
            }

            if (tool === "Text") {
                return;
            }

            if (tool === "Image") return;

            if (tool === "Eraser") {
                erasingRef.current = true;
                lastErasePointRef.current = point;
                eraseSegment(point, point);
                return;
            }

            const drawing: DrawingState = {
                id: createShapeId(),
                start: point,
                pencilPoints: [],
            };
            drawingRef.current = drawing;
            // The first pencil sample is always (0, 0) relative to the start.
            const shape = updateDraft(tool, drawing, point, constrainCircle);
            if (shape) setDraft({ toolSession, shape });
            setSelectedId(null);
        },
        [eraseSegment, setSelectedId, tool, toolSession]
    );

    const updateAt = useCallback(
        (point: Point, constrainCircle: boolean) => {
            if (erasingRef.current) {
                const previous = lastErasePointRef.current ?? point;
                eraseSegment(previous, point);
                lastErasePointRef.current = point;
                return;
            }

            const drawing = drawingRef.current;
            if (!drawing) return;

            const shape = updateDraft(tool, drawing, point, constrainCircle);
            if (shape) setDraft({ toolSession, shape });
        },
        [eraseSegment, tool, toolSession]
    );

    const finishAt = useCallback(
        (point: Point, constrainCircle: boolean) => {
            if (erasingRef.current) {
                const previous = lastErasePointRef.current ?? point;
                eraseSegment(previous, point);
                erasingRef.current = false;
                lastErasePointRef.current = null;
                return;
            }

            const drawing = drawingRef.current;
            if (!drawing) return;

            const shape = updateDraft(tool, drawing, point, constrainCircle);

            if (shape && isDrawableShape(shape)) {
                setShapes((current) => [...current, shape]);
            }

            drawingRef.current = null;
            setDraft(null);
        },
        [eraseSegment, setShapes, tool]
    );

    const handleMouseDown = (
        event: Konva.KonvaEventObject<MouseEvent>
    ) => {
        const point = getPointer();
        if (!point) return;
        startAt(
            point,
            event.target === stageRef.current,
            event.evt.shiftKey
        );
    };

    const handleMouseMove = (
        event: Konva.KonvaEventObject<MouseEvent>
    ) => {
        const point = getPointer();
        if (point) updateAt(point, event.evt.shiftKey);
    };

    const handleMouseUp = (
        event: Konva.KonvaEventObject<MouseEvent>
    ) => {
        const point = getPointer();
        if (point) finishAt(point, event.evt.shiftKey);
    };

    const handleClick = () => {
        if (tool !== "Text") return;
        const point = getPointer();
        if (point) onTextStart(point);
    };

    const handleTap = () => {
        if (tool !== "Text") return;
        const point = getPointer();
        if (point) onTextStart(point);
    };

    const handleTouchStart = (
        event: Konva.KonvaEventObject<TouchEvent>
    ) => {
        const point = getPointer();
        if (!point) return;
        event.evt.preventDefault();
        startAt(point, event.target === stageRef.current, false);
    };

    const handleTouchMove = () => {
        const point = getPointer();
        if (point) updateAt(point, false);
    };

    const handleTouchEnd = () => {
        const point = getPointer();
        if (point) finishAt(point, false);
    };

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

                    if (
                        item.type === "line" ||
                        item.type === "arrow"
                    ) {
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
                            points: item.points.map((value, index) =>
                                value * (index % 2 === 0 ? scaleX : scaleY)
                            ),
                        };
                    }

                    if (
                        item.type === "line" ||
                        item.type === "arrow"
                    ) {
                        const points = (
                            node as Konva.Line
                        ).points();

                        return {
                            ...item,
                            x1: node.x(),
                            y1: node.y(),
                            x2: node.x() + (points[2] ?? 0) * scaleX,
                            y2: node.y() + (points[3] ?? 0) * scaleY,
                        };
                    }

                    if (item.type === "circle") {
                        return {
                            ...item,
                            x: node.x(),
                            y: node.y(),
                            width: Math.max(
                                4,
                                item.width * scaleX
                            ),
                            height: Math.max(
                                4,
                                item.height * scaleY
                            ),
                        };
                    }

                    if (item.type === "text") {
                        return {
                            ...item,
                            x: node.x(),
                            y: node.y(),
                            fontSize: Math.max(
                                8,
                                item.fontSize * scaleY
                            ),
                        };
                    }

                    return {
                        ...item,
                        x: node.x(),
                        y: node.y(),
                        width: Math.max(
                            4,
                            node.width() * scaleX
                        ),
                        height: Math.max(
                            4,
                            node.height() * scaleY
                        ),
                    };
                })
            );
        },
        [setShapes]
    );

    const renderedShapes = draft
        ? draft.toolSession === toolSession
            ? [...shapes, draft.shape]
            : shapes
        : shapes;
    const selectedShape = shapes.find(
        (shape) => shape.id === selectedId
    );
    const canTransform =
        tool === "Pointer" &&
        selectedShape !== undefined;

    return (
        <div ref={containerRef} className="absolute inset-0">
            {size.width > 0 && size.height > 0 && (
                <Stage
                    ref={stageRef}
                    width={size.width}
                    height={size.height}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onClick={handleClick}
                    onTap={handleTap}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <Layer>
                        {renderedShapes.map((shape) => (
                            <ShapeNode
                                key={shape.id}
                                shape={shape}
                                tool={tool}
                                registerNode={registerNode}
                                onSelect={setSelectedId}
                                onDragEnd={handleDragEnd}
                                onTransformEnd={handleTransformEnd}
                                onTextEdit={(textShape) =>
                                    onTextStart(
                                        {
                                            x: textShape.x,
                                            y: textShape.y,
                                        },
                                        textShape
                                    )
                                }
                                onImageError={onImageError}
                            />
                        ))}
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
                                    const minimum = selectedShape.type === "pencil"
                                        ? selectedShape.strokeWidth
                                        : 4;
                                    return newBox.width < minimum || newBox.height < minimum
                                        ? oldBox
                                        : newBox;
                                }}
                            />
                        )}
                    </Layer>
                </Stage>
            )}
        </div>
    );
}
