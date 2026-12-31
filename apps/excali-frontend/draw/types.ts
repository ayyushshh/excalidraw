export type Tool =
    | "Rectangle"
    | "Circle"
    | "Line"
    | "Arrow"
    | "Diamond"
    | "Text"
    | "Image"
    | "Pointer"
    | "Hand"
    | "Eraser"
    | "Pencil";

export type StrokeStyle = {
    color: string;
    strokeWidth: number;
    strokeStyle: "solid" | "dashed" | "dotted";
};
export type TextStyle = {
    fontSize: number;
    fontFamily: "handwritten" | "sans" | "mono";
    fontWeight: "normal" | "bold" | "extra-bold";
    align: "left" | "center" | "right";
};
export type Style = StrokeStyle &
    TextStyle & {
        fill: string;
        opacity: number;
        roughness: "architect" | "artist" | "cartoonist";
        edge: "sharp" | "rounded";
    };

// Optional fields keep drawings made before the style panel readable.
type Base = { id: string; opacity?: number };
type Stroke = Base & { color: string } & Partial<StrokeStyle>;
type Geometric = Stroke & Partial<Pick<Style, "roughness">>;
type Box = Point & { width: number; height: number };
type Closed = Geometric & Box & { fill?: string };
type Segment = Geometric & {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    strokeWidth: number;
};

export type Shape =
    | (Closed & { type: "rect"; edge?: Style["edge"] })
    | (Closed & { type: "diamond"; edge?: Style["edge"] })
    | (Closed & { type: "circle" })
    | (Segment & { type: "line" })
    | (Segment & { type: "arrow"; bend?: Point })
    | (Stroke &
          Point & { type: "pencil"; points: number[]; strokeWidth: number })
    | (Base &
          Point &
          Partial<TextStyle> & {
              type: "text";
              text: string;
              color: string;
              fontSize: number;
              fontWeight: TextStyle["fontWeight"];
          })
    | (Base & Box & { type: "image"; src: string; color?: string });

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

export type SetShapes = React.Dispatch<React.SetStateAction<Shape[]>>;
export type SetSelection = React.Dispatch<React.SetStateAction<string[]>>;
export type SegmentShape = Extract<Shape, { type: "line" | "arrow" }>;
