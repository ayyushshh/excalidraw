import { Minus, Plus, Scan } from "lucide-react";
import { MIN_SCALE, MAX_SCALE } from "../utils/coordinates";

type Props = {
    scale: number;
    zoom: (factor: number | null) => void;
    reset: () => void;
};

export default function ZoomControls({ scale, zoom, reset }: Props) {
    return (
        <div
            role="group"
            aria-label="Canvas zoom"
            onMouseDown={(event) => event.preventDefault()}
            style={{ left: process.env.NODE_ENV === "development" ? 72 : 20 }}
            className="surface zoom-controls"
        >
            <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                disabled={scale <= MIN_SCALE}
                onClick={() => zoom(1 / 1.2)}
            >
                <Minus size={16} />
            </button>
            <button
                type="button"
                title="Reset zoom to 100%"
                className="w-16 text-sm font-medium tabular-nums"
                onClick={() => zoom(null)}
            >
                {Math.round(scale * 100)}%
            </button>
            <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                disabled={scale >= MAX_SCALE}
                onClick={() => zoom(1.2)}
            >
                <Plus size={16} />
            </button>
            <span className="divider" />
            <button
                type="button"
                title="Reset viewport"
                aria-label="Reset viewport"
                onClick={reset}
            >
                <Scan size={16} />
            </button>
        </div>
    );
}
