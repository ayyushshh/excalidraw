
type size = "small" | "medium" | "large";
type weight = "normal" | "bold" | "extra-bold";

type Shape =
    | {
          type: "rect";
          startX: number;
          startY: number;
          width: number;
          height: number;
          color?: string;
      }
    | {
          type: "circle";
          x: number;
          y: number;
          radius: number;
          color?: string;
      }
    | {
          type: "line";
          x1: number;
          y1: number;
          x2: number;
          y2: number;
          color?: string;
          width?: number;
      }
    | {
          type: "text";
          x: number;
          y: number;
          text: string;
          color?: string;
          fontSize?: size;
          fontWeight?: weight;
      }
    | {
          type: "image";
          x: number;
          y: number;
          url: string;
      }
    | {
          type: "diamond";
          startX: number;
          startY: number;
          width: number;
          height: number;
          color?: string;
      };

export const existingShapes: Shape[] = [];

type Tool =
    | "Rectangle"
    | "Circle"
    | "Line"
    | "Text"
    | "Move"
    | "diamond"
    | "eraser"
    | "photos";

const fontSizes: Record<size, number> = {
    small: 14,
    medium: 18,
    large: 26,
};

// Draw every saved shape again.
export function drawAllShapes(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    shapes: Shape[]
) {
    shapes.forEach((shape) => {
        ctx.save();

        if (shape.type === "rect") {
            ctx.strokeStyle = shape.color ?? "#c2255c";

            ctx.strokeRect(
                shape.startX,
                shape.startY,
                shape.width,
                shape.height
            );
        } else if (shape.type === "circle") {
            ctx.beginPath();

            ctx.arc(
                shape.x,
                shape.y,
                shape.radius,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = shape.color ?? "#c2255c";
            ctx.stroke();
        } else if (shape.type === "line") {
            ctx.beginPath();

            ctx.strokeStyle = shape.color ?? "#c2255c";
            ctx.lineWidth = shape.width ?? 1;

            ctx.moveTo(shape.x1, shape.y1);
            ctx.lineTo(shape.x2, shape.y2);

            ctx.stroke();
        } else if (shape.type === "text") {
            const fontSize = fontSizes[shape.fontSize ?? "medium"];

            const fontWeight =
                shape.fontWeight === "extra-bold"
                    ? "900"
                    : shape.fontWeight ?? "normal";

            ctx.font = `${fontWeight} ${fontSize}px sans-serif`;
            ctx.fillStyle = shape.color ?? "#d1d5db";
            ctx.textBaseline = "top";

            shape.text.split("\n").forEach((line, index) => {
                ctx.fillText(
                    line,
                    shape.x,
                    shape.y + index * (fontSize + 4)
                );
            });
        } else if (shape.type === "diamond") {
            ctx.beginPath();

            ctx.moveTo(
                shape.startX + shape.width / 2,
                shape.startY
            );

            ctx.lineTo(
                shape.startX + shape.width,
                shape.startY + shape.height / 2
            );

            ctx.lineTo(
                shape.startX + shape.width / 2,
                shape.startY + shape.height
            );

            ctx.lineTo(
                shape.startX,
                shape.startY + shape.height / 2
            );

            ctx.closePath();

            ctx.strokeStyle = shape.color ?? "#c2255c";
            ctx.stroke();
        }

        // Image rendering will be implemented separately.
        ctx.restore();
    });
}

// Check whether the eraser position intersects a shape.
function isInsideShape(
    x: number,
    y: number,
    shape: Shape,
    ctx: CanvasRenderingContext2D
): boolean {
    const tolerance = 6;

    if (shape.type === "rect" || shape.type === "diamond") {
        const left = Math.min(
            shape.startX,
            shape.startX + shape.width
        );

        const right = Math.max(
            shape.startX,
            shape.startX + shape.width
        );

        const top = Math.min(
            shape.startY,
            shape.startY + shape.height
        );

        const bottom = Math.max(
            shape.startY,
            shape.startY + shape.height
        );

        return (
            x >= left - tolerance &&
            x <= right + tolerance &&
            y >= top - tolerance &&
            y <= bottom + tolerance
        );
    }

    if (shape.type === "circle") {
        const distance = Math.hypot(
            x - shape.x,
            y - shape.y
        );

        return distance <= shape.radius + tolerance;
    }

    if (shape.type === "line") {
        const dx = shape.x2 - shape.x1;
        const dy = shape.y2 - shape.y1;

        const lengthSquared = dx * dx + dy * dy;

        // Handle a line whose endpoints are identical.
        if (lengthSquared === 0) {
            return Math.hypot(
                x - shape.x1,
                y - shape.y1
            ) <= tolerance + (shape.width ?? 1) / 2;
        }

        // Find the closest point on the line segment.
        const t = Math.max(
            0,
            Math.min(
                1,
                ((x - shape.x1) * dx +
                    (y - shape.y1) * dy) /
                    lengthSquared
            )
        );

        const closestX = shape.x1 + t * dx;
        const closestY = shape.y1 + t * dy;

        const distance = Math.hypot(
            x - closestX,
            y - closestY
        );

        return (
            distance <= tolerance + (shape.width ?? 1) / 2
        );
    }

    if (shape.type === "text") {
        const fontSize = fontSizes[shape.fontSize ?? "medium"];

        const fontWeight =
            shape.fontWeight === "extra-bold"
                ? "900"
                : shape.fontWeight ?? "normal";

        ctx.save();

        ctx.font = `${fontWeight} ${fontSize}px sans-serif`;

        const lines = shape.text.split("\n");

        const textWidth = Math.max(
            0,
            ...lines.map((line) => ctx.measureText(line).width)
        );

        ctx.restore();

        const textHeight = lines.length * (fontSize + 4);

        return (
            x >= shape.x - tolerance &&
            x <= shape.x + textWidth + tolerance &&
            y >= shape.y - tolerance &&
            y <= shape.y + textHeight + tolerance
        );
    }

    // Image hit-testing needs image dimensions.
    return false;
}

export function initDrawLogic(
    canvas: HTMLCanvasElement,
    selectedTool: Tool
) {
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let clicked = false;
    let startX = 0;
    let startY = 0;

    const getPosition = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();

        // Convert screen coordinates to canvas coordinates.
        return {
            x:
                (e.clientX - rect.left) *
                (canvas.width / rect.width),
            y:
                (e.clientY - rect.top) *
                (canvas.height / rect.height),
        };
    };

    const redrawCanvas = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        drawAllShapes(ctx, canvas, existingShapes);
    };

    const eraseAtPosition = (x: number, y: number) => {
        // Iterate backwards so removing an item doesn't skip the next one.
        for (let i = existingShapes.length - 1; i >= 0; i--) {
            if (
                isInsideShape(
                    x,
                    y,
                    existingShapes[i],
                    ctx
                )
            ) {
                existingShapes.splice(i, 1);
            }
        }

        redrawCanvas();
    };

    const mouseDown = (e: MouseEvent) => {
        const pos = getPosition(e);

        clicked = true;

        startX = pos.x;
        startY = pos.y;

        if (selectedTool === "eraser") {
            eraseAtPosition(pos.x, pos.y);
            return;
        }
    };

    const mouseMove = (e: MouseEvent) => {
        if (!clicked) return;

        const pos = getPosition(e);

        // Eraser mode: remove shapes instead of drawing previews.
        if (selectedTool === "eraser") {
            eraseAtPosition(pos.x, pos.y);
            return;
        }

        const currentX = pos.x;
        const currentY = pos.y;

        const width = currentX - startX;
        const height = currentY - startY;

        const radius = Math.hypot(width, height);

        redrawCanvas();

        ctx.save();

        ctx.strokeStyle = "#c2255c";
        ctx.lineWidth = 2;

        if (selectedTool === "Rectangle") {
            ctx.strokeRect(
                startX,
                startY,
                width,
                height
            );
        } else if (selectedTool === "Line") {
            ctx.beginPath();

            ctx.moveTo(startX, startY);
            ctx.lineTo(currentX, currentY);

            ctx.stroke();
        } else if (selectedTool === "Circle") {
            ctx.beginPath();

            ctx.arc(
                startX,
                startY,
                radius,
                0,
                Math.PI * 2
            );

            ctx.stroke();
        } else if (selectedTool === "Text") {
            ctx.fillStyle = "#c2255c";
            ctx.fillText("Hello World", startX, startY);
        } else if (selectedTool === "diamond") {
            ctx.beginPath();

            ctx.moveTo(
                startX + width / 2,
                startY
            );

            ctx.lineTo(
                startX + width,
                startY + height / 2
            );

            ctx.lineTo(
                startX + width / 2,
                startY + height
            );

            ctx.lineTo(
                startX,
                startY + height / 2
            );

            ctx.closePath();
            ctx.stroke();
        }

        ctx.restore();
    };

    const mouseUp = (e: MouseEvent) => {
        if (!clicked) return;

        clicked = false;

        // Never create a shape when the eraser is active.
        if (selectedTool === "eraser") return;

        const pos = getPosition(e);

        const width = pos.x - startX;
        const height = pos.y - startY;

        if (selectedTool === "Rectangle") {
            existingShapes.push({
                type: "rect",
                startX,
                startY,
                width,
                height,
                color: "#c2255c",
            });
        } else if (selectedTool === "Circle") {
            existingShapes.push({
                type: "circle",
                x: startX,
                y: startY,
                radius: Math.hypot(width, height),
                color: "#c2255c",
            });
        } else if (selectedTool === "Line") {
            existingShapes.push({
                type: "line",
                x1: startX,
                y1: startY,
                x2: pos.x,
                y2: pos.y,
                color: "#c2255c",
                width: 2,
            });
        } else if (selectedTool === "Text") {
            existingShapes.push({
                type: "text",
                x: startX,
                y: startY,
                text: "Hello World",
                color: "#c2255c",
            });
        } else if (selectedTool === "diamond") {
            existingShapes.push({
                type: "diamond",
                startX,
                startY,
                width,
                height,
                color: "#c2255c",
            });
        }

        redrawCanvas();
    };

    // Stop drawing if the mouse is released outside the canvas.
    const handleWindowMouseUp = (e: MouseEvent) => {
        if (!clicked) return;

        const rect = canvas.getBoundingClientRect();

        if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
        ) {
            clicked = false;
            redrawCanvas();
            return;
        }

        mouseUp(e);
    };

    canvas.addEventListener("mousedown", mouseDown);
    canvas.addEventListener("mousemove", mouseMove);
    window.addEventListener("mouseup", handleWindowMouseUp);

    return () => {
        canvas.removeEventListener("mousedown", mouseDown);
        canvas.removeEventListener("mousemove", mouseMove);
        window.removeEventListener("mouseup", handleWindowMouseUp);
    };
}
