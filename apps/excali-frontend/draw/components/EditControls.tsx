import { Copy, CopyPlus, ClipboardPaste, Undo2, Redo2 } from "lucide-react";
import type { CanvasActions } from "../hooks/useCanvasActions";

const commands = [
    ["undo", Undo2, "Undo", "Z"],
    ["redo", Redo2, "Redo", "Shift+Z"],
    ["copy", Copy, "Copy", "C"],
    ["paste", ClipboardPaste, "Paste", "V"],
    ["duplicate", CopyPlus, "Duplicate", "D"],
] as const;

export default function EditControls({ actions }: { actions: CanvasActions }) {
    return (
        <div
            role="group"
            aria-label="Canvas edits"
            className="surface edit-controls"
        >
            {commands.map(([key, Icon, label, shortcut]) => (
                <button
                    key={key}
                    type="button"
                    aria-label={label}
                    title={label + " (Ctrl/⌘+" + shortcut + ")"}
                    disabled={!actions[key]}
                    onClick={actions[key] ?? undefined}
                >
                    <Icon size={16} />
                </button>
            ))}
        </div>
    );
}
