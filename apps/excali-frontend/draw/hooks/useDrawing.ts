import { applyStyle } from "../utils/shapeStyles";
import { useState, useRef, useCallback, useEffect } from "react";
import {
    createShapeId,
    type Shape,
    type Point,
    type Tool,
    type Style,
    type SetShapes,
} from "../types";
import { createDraft, isDrawableShape } from "../utils/geometry";

type DrawingState = {
    id: string;
    start: Point;
    pencilPoints: number[];
    style: Style;
};

type DraftState = {
    toolSession: number;
    shape: Shape;
};

function updateDraft(
    tool: Tool,
    drawing: DrawingState,
    end: Point,
    constrainCircle: boolean
): Shape | null {
    const { id, start, pencilPoints, style } = drawing;

    if (tool === "Pencil") {
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        // Mouse up can repeat the last move. Keep only distinct neighbors.
        if (pencilPoints.at(-2) !== dx || pencilPoints.at(-1) !== dy) {
            pencilPoints.push(dx, dy);
        }

        return applyStyle(
            {
                id,
                type: "pencil",
                ...start,
                // Only the ref is mutable. React gets a snapshot for each frame.
                points: [...pencilPoints],
                strokeWidth: style.strokeWidth,
                color: style.color,
            },
            style
        );
    }

    const shape = createDraft(tool, id, start, end, constrainCircle, style);
    return shape ? applyStyle(shape, style) : null;
}

export function useDrawing(
    tool: Tool,
    toolSession: number,
    setShapes: SetShapes,
    style: Style
) {
    const drawingRef = useRef<DrawingState | null>(null);
    const [draft, setDraft] = useState<DraftState | null>(null);

    const cancel = useCallback(() => {
        drawingRef.current = null;
        setDraft(null);
    }, []);
    // Discard the old session even when the user selects the same tool again.
    useEffect(() => cancel, [tool, toolSession, cancel]);
    function startAt(point: Point, constrainCircle: boolean) {
        const drawing: DrawingState = {
            id: createShapeId(),
            start: point,
            pencilPoints: [],
            style,
        };
        drawingRef.current = drawing;
        // The first pencil sample is always (0, 0) relative to the start.
        const shape = updateDraft(tool, drawing, point, constrainCircle);
        if (shape) setDraft({ toolSession, shape });
    }

    function updateAt(point: Point, constrainCircle: boolean) {
        const drawing = drawingRef.current;
        if (!drawing) return;

        const shape = updateDraft(tool, drawing, point, constrainCircle);
        if (shape) setDraft({ toolSession, shape });
    }

    function finishAt(point: Point, constrainCircle: boolean) {
        const drawing = drawingRef.current;
        if (!drawing) return;

        const shape = updateDraft(tool, drawing, point, constrainCircle);

        if (shape && isDrawableShape(shape)) {
            setShapes((current) => [...current, shape]);
        }
        cancel();
    }
    return {
        startAt,
        updateAt,
        finishAt,
        cancel,
        draft: draft?.toolSession === toolSession ? draft.shape : null,
    };
}
