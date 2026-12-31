import {
    Circle,
    Diamond,
    Eraser,
    Hand,
    MousePointer2,
    Image as ImageIcon,
    Minus,
    MoveRight,
    Pencil,
    RectangleHorizontal,
    Type,
    type LucideIcon,
} from "lucide-react";
import type { Tool } from "../types";

const tools: [Tool, LucideIcon][] = [
    ["Pointer", MousePointer2],
    ["Hand", Hand],
    ["Rectangle", RectangleHorizontal],
    ["Circle", Circle],
    ["Diamond", Diamond],
    ["Arrow", MoveRight],
    ["Line", Minus],
    ["Pencil", Pencil],
    ["Text", Type],
    ["Image", ImageIcon],
    ["Eraser", Eraser],
];

export default function Toolbar({
    tool,
    selectTool,
    handleImageTool,
}: {
    tool: Tool;
    selectTool: (tool: Tool) => void;
    handleImageTool: () => void;
}) {
    return (
        <nav aria-label="Drawing tools" className="surface tools">
            {tools.map(([name, Icon]) => (
                <button
                    key={name}
                    type="button"
                    title={name}
                    aria-label={name}
                    aria-pressed={tool === name}
                    onClick={() =>
                        name === "Image" ? handleImageTool() : selectTool(name)
                    }
                >
                    <Icon size={17} strokeWidth={1.8} />
                    <span className="tool-tip" aria-hidden="true">
                        {name}
                    </span>
                </button>
            ))}
        </nav>
    );
}
