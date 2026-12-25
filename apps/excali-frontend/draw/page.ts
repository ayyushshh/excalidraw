type size = "small" | "medium" | "large";
type weight = "normal" | "bold" | "extra-bold";

type Shape = {
    type: "rect";
    startX: number;
    startY: number;
    width: number;
    height: number;
    color?: string;
} | {
    type: "circle";
    x: number;
    y: number; 
    radius: number;
    color?: string;
} | {
    type: "line";
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color?: string;
    width?: number;
} | {
    type: "text";
    x: number;
    y: number;
    text: string;
    color?: string;
    fontSize?: size;
    fontWeight?: weight;
} | {
    type: "image";
    x: number;
    y: number;
    url: string;
} | {
    type : "diamond";
    x: number;
    y: number;
    width: number;
    height: number;
}
export const existingShapes: Shape[] = [];

interface textData{
    x: number,
    y: number,
    value: string
}

export function drawAllShapes(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, existingShapes: Shape[]) {
    existingShapes.forEach( (shape) => {
        if (shape.type === "rect") {
            ctx.save();
            ctx.strokeStyle = shape.color ?? "#c2255c";

            ctx.strokeRect(
                shape.startX,
                shape.startY,
                shape.width,
                shape.height
            );
            ctx.restore();
        }
        if (shape.type === "circle") {
            ctx.save();
            ctx.beginPath();

            ctx.arc(
                shape.x,
                shape.y,
                shape.radius,
                0,
                2 * Math.PI
            );

            ctx.strokeStyle = shape.color ?? "#c2255c";
            ctx.stroke();
            ctx.restore();
        }
        if(shape.type === "line") {
            ctx.save();
            ctx.beginPath();
            ctx.strokeStyle = shape.color ?? "#c2255c";
            ctx.moveTo(shape.x1, shape.y1);
            ctx.lineTo(shape.x2, shape.y2);
            ctx.lineWidth = shape.width ?? 1;
            ctx.stroke();
            ctx.restore();
        }
        
    if (shape.type === "text") {
        ctx.save();

        const fontSizes = {
            small: 14,
            medium: 18,
            large: 26,
        };

        const fontSize = fontSizes[shape.fontSize ?? "medium"];

        const fontWeight =
            shape.fontWeight === "extra-bold"
                ? "900"
                : shape.fontWeight ?? "normal";

        ctx.font = `${fontWeight} ${fontSize}px virgil`;
        ctx.fillStyle = shape.color ?? "#d1d5db";
        ctx.textBaseline = "top";

        const lines = shape.text.split("\n");

        lines.forEach((line, index) => {
            ctx.fillText(
                line,
                shape.x,
                shape.y + index * (fontSize + 4)
            );
        });

        ctx.restore();
    }

    })
}


type Tool = "Rectangle" | "Circle" | "Line" | "Text" | "Move" | "Diamond";

export function initDrawLogic(
    canvas: HTMLCanvasElement,
    selectedTool: Tool,
    textData?: textData
) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let clicked = false;
    let startX = 0;
    let startY = 0;

    const getPosition = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();

        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    const mouseDown = (e: MouseEvent) => {
        clicked = true;

        const pos = getPosition(e);

        startX = pos.x;
        startY = pos.y;
    };

    const mouseMove = (e: MouseEvent) => {
        if (!clicked) return;

        const pos = getPosition(e);

        const currentX = pos.x;
        const currentY = pos.y;

        const width = currentX - startX;
        const height = currentY - startY;

        const radius = Math.sqrt(
            width ** 2 + height ** 2
        );

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        drawAllShapes(ctx, canvas, existingShapes);

        ctx.beginPath();
        ctx.strokeStyle = "#c2255c";

        if (selectedTool === "Rectangle") {
            ctx.save();
            ctx.strokeRect(
                startX,
                startY,
                width,
                height
            );
            ctx.restore();
        }

        if (selectedTool === "Line") {
            ctx.save();
            ctx.strokeStyle = "#c2255c";
            ctx.moveTo(startX, startY);
            ctx.lineTo(currentX, currentY);
            ctx.stroke();
            ctx.restore();
        }

        if (selectedTool === "Circle") {
            ctx.save();
            ctx.arc(
                startX,
                startY,
                radius,
                0,
                Math.PI * 2
            );

            ctx.stroke();
            ctx.restore();
        }
        if (selectedTool === "Text") {
            ctx.save();
            //will add font later
            ctx.fillStyle = "#c2255c";
            ctx.fillText("Hello World", startX, startY);
            ctx.restore();
        }
    };

    const mouseUp = (e: MouseEvent) => {
        if (!clicked) return;

        clicked = false;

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
                color: "#c2255c"
            });
        }

        if (selectedTool === "Circle") {
            const radius = Math.sqrt(
                width ** 2 + height ** 2
            );

            existingShapes.push({
                type: "circle",
                x: startX,
                y: startY,
                radius: radius,
                color: "#c2255c"
            });
        }
        if (selectedTool === "Line") {
            existingShapes.push({
                type: "line",
                x1: startX,
                y1: startY,
                x2: pos.x,
                y2: pos.y,
                color: "#c2255c",
                width: 2
            });
        }

        if(selectedTool === "Text") {
            existingShapes.push({
                type: "text",
                x: startX,
                y: startY,
                text: "Hello World",
                color: "#c2255c"
            });
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        drawAllShapes(ctx, canvas, existingShapes);
    };

    canvas.addEventListener("mousedown", mouseDown);
    canvas.addEventListener("mousemove", mouseMove);
    canvas.addEventListener("mouseup", mouseUp);

    // Important: remove listeners when changing tools
    return () => {
        canvas.removeEventListener("mousedown", mouseDown);
        canvas.removeEventListener("mousemove", mouseMove);
        canvas.removeEventListener("mouseup", mouseUp);
    };
}