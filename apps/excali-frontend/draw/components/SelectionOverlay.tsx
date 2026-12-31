import { Circle, Rect } from "react-konva";
import type Konva from "konva";
import type { SegmentShape, SetShapes } from "../types";
import {
    arrowMiddle,
    bendArrow,
    moveEndpoint,
    type Bounds,
} from "../utils/geometry";

export function SelectionMarquee({
    box,
    scale,
}: {
    box: Bounds;
    scale: number;
}) {
    return (
        <Rect
            {...box}
            listening={false}
            stroke="#818cf8"
            strokeWidth={1 / scale}
            fill="rgba(114,124,246,0.15)"
        />
    );
}

function cursor(node: Konva.Node, value: string) {
    const stage = node.getStage();
    if (stage) stage.container().style.cursor = value;
}

export function EndpointHandles({
    shape,
    scale,
    setShapes,
}: {
    shape: SegmentShape;
    scale: number;
    setShapes: SetShapes;
}) {
    type Handle = "start" | "middle" | "end";
    const handles: Handle[] =
        shape.type === "arrow" ? ["middle", "start", "end"] : ["start", "end"];

    function position(end: Handle) {
        if (end === "middle" && shape.type === "arrow")
            return arrowMiddle(shape);
        return end === "start"
            ? { x: shape.x1, y: shape.y1 }
            : { x: shape.x2, y: shape.y2 };
    }

    function move(end: Handle, node: Konva.Node) {
        // Handle positions are already local to the Layer, just like the shape.
        const next =
            end === "middle"
                ? shape.type === "arrow"
                    ? bendArrow(shape, node.position(), scale)
                    : shape
                : moveEndpoint(shape, end, node.position());
        if (end === "middle" && next.type === "arrow")
            node.position(arrowMiddle(next));
        if (next === shape) {
            node.position(position(end));
            return;
        }
        setShapes((current) =>
            current.map((item) => (item.id === shape.id ? next : item))
        );
    }

    return (
        <>
            {handles.map((end) => (
                <Circle
                    key={end}
                    {...position(end)}
                    fill={end === "middle" ? "#c7d2fe" : "white"}
                    stroke="#6356d6"
                    radius={5 / scale}
                    strokeWidth={2 / scale}
                    hitStrokeWidth={10 / scale}
                    draggable
                    onMouseEnter={(event) => cursor(event.target, "grab")}
                    onMouseLeave={(event) => cursor(event.target, "")}
                    onDragStart={(event) => cursor(event.target, "grabbing")}
                    onDragMove={(event) => move(end, event.target)}
                    onDragEnd={(event) => {
                        cursor(event.target, "");
                        move(end, event.target);
                    }}
                />
            ))}
        </>
    );
}
