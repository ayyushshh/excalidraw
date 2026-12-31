import { useRef, useState, useEffect } from "react";

export function useCanvasSize() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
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

    return { size, containerRef };
}
