export type Tool =
    | "Rectangle"
    | "Circle"
    | "Line"
    | "Arrow"
    | "Diamond"
    | "Text"
    | "Image"
    | "Pointer"
    | "Eraser"
    | "Pencil";

type ShapeBase = {
    id: string;
    color: string;
};

export type Shape =
    | (ShapeBase & {
          type: "rect";
          x: number;
          y: number;
          width: number;
          height: number;
      })
    | (ShapeBase & {
          type: "circle";
          x: number;
          y: number;
          width: number;
          height: number;
      })
    | (ShapeBase & {
          type: "line";
          x1: number;
          y1: number;
          x2: number;
          y2: number;
          strokeWidth: number;
      })
    | (ShapeBase & {
          type: "arrow";
          x1: number;
          y1: number;
          x2: number;
          y2: number;
          strokeWidth: number;
      })
    | (ShapeBase & {
          type: "diamond";
          x: number;
          y: number;
          width: number;
          height: number;
      })
    | (ShapeBase & {
          type: "text";
          x: number;
          y: number;
          text: string;
          fontSize: number;
          fontWeight: "normal" | "bold" | "extra-bold";
      })
    | (ShapeBase & {
          type: "image";
          x: number;
          y: number;
          width: number;
          height: number;
          src: string;
      })
    | (ShapeBase & {
          type: "pencil";
          x: number;
          y: number;
          // Alternating X and Y offsets from the stroke's origin.
          points: number[];
          strokeWidth: number;
      });

export type Point = {
    x: number;
    y: number;
};

export function createShapeId() {
    return (
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(36).slice(2)}`
    );
}
