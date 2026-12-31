"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import Artist from "./Artist";
import { RotateCcw } from "lucide-react";

export default function Mascot() {
    const button = useRef<HTMLButtonElement>(null);
    const drag = useRef<{
        id: number;
        x: number;
        y: number;
        left: number;
        top: number;
        moved: boolean;
    } | null>(null);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [waving, setWaving] = useState(false);
    const reset = () => {
        setOffset({ x: 0, y: 0 });
        drag.current = null;
    };
    useEffect(() => {
        const face = button.current!;
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        function follow(e: globalThis.PointerEvent) {
            if (motion.matches || e.pointerType === "touch") return;
            const box = face.getBoundingClientRect();
            const x = e.clientX - box.left - box.width * 0.45,
                y = e.clientY - box.top - box.height * 0.37;
            const factor =
                Math.hypot(x, y) > 420
                    ? 0
                    : 1 / Math.max(45, Math.hypot(x, y) / 3);
            face.style.setProperty(
                "--look",
                "translate(" + x * factor + "px," + y * factor + "px)"
            );
        }
        window.addEventListener("pointermove", follow);
        window.addEventListener("resize", reset);
        return () => {
            window.removeEventListener("pointermove", follow);
            window.removeEventListener("resize", reset);
        };
    }, []);
    function move(e: PointerEvent<HTMLButtonElement>) {
        const start = drag.current;
        if (!start || start.id !== e.pointerId) return;
        const dx = e.clientX - start.x,
            dy = e.clientY - start.y;
        if (!start.moved && Math.hypot(dx, dy) < 5) return;
        start.moved = true;
        const el = e.currentTarget,
            area = el.offsetParent;
        if (!area) return;
        setOffset({
            x: Math.max(
                -el.offsetLeft,
                Math.min(
                    area.clientWidth - el.offsetLeft - el.offsetWidth,
                    start.left + dx
                )
            ),
            y: Math.max(
                -el.offsetTop,
                Math.min(
                    area.clientHeight - el.offsetTop - el.offsetHeight,
                    start.top + dy
                )
            ),
        });
    }
    return (
        <>
            <button
                ref={button}
                className="artist"
                aria-label="Wave at the artist or drag to move"
                style={{
                    transform:
                        "translate(" + offset.x + "px," + offset.y + "px)",
                }}
                data-wave={waving}
                onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = {
                        id: e.pointerId,
                        x: e.clientX,
                        y: e.clientY,
                        left: offset.x,
                        top: offset.y,
                        moved: false,
                    };
                }}
                onPointerMove={move}
                onPointerCancel={reset}
                onLostPointerCapture={(e) => {
                    if (drag.current?.id === e.pointerId) drag.current = null;
                }}
                onPointerUp={(e) => {
                    if (drag.current?.id !== e.pointerId) return;
                    if (!drag.current.moved) setWaving(true);
                    drag.current = null;
                }}
                onClick={(e) => {
                    if (!e.detail) setWaving(true);
                }}
                onAnimationEnd={(e) => {
                    if (e.animationName === "wave") setWaving(false);
                }}
            >
                <Artist />
            </button>
            {offset.x !== 0 || offset.y !== 0 ? (
                <button className="reset-artist" onClick={reset}>
                    <RotateCcw size={14} /> Reset artist
                </button>
            ) : (
                <span aria-hidden="true" className="drag-note">
                    drag me!
                    <svg
                        width="54"
                        height="40"
                        viewBox="0 0 54 40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                    >
                        <path d="M49 3Q46 30 5 31m10-9L4 31l13 5" />
                    </svg>
                </span>
            )}
        </>
    );
}
