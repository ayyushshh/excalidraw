import { useEffect, useRef, useState, type RefObject } from "react";
import type { Point, Tool } from "../types";
import {
    clientToScreen,
    INITIAL_VIEWPORT,
    panBy,
    screenCenter,
    zoomAt,
} from "../utils/coordinates";

type Pinch = { center: Point; distance: number };
function measurePinch(touches: TouchList, bounds: DOMRect): Pinch {
    const a = clientToScreen(touches[0], bounds);
    const b = clientToScreen(touches[1], bounds);
    return {
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    };
}

export function useViewport(
    containerRef: RefObject<HTMLDivElement | null>,
    tool: Tool,
    toolSession: number
) {
    const [viewport, setViewport] = useState(INITIAL_VIEWPORT);
    const [spaceHeld, setSpaceHeld] = useState(false);
    const [panning, setPanning] = useState(false);
    // The canvas registers cleanup for the current draft, eraser and Konva drag.
    const interruptRef = useRef<(() => void) | null>(null);

    function zoom(factor: number | null) {
        const container = containerRef.current;
        if (!container) return;
        interruptRef.current?.();
        const center = screenCenter(container.getBoundingClientRect());
        setViewport((view) =>
            zoomAt(view, center, factor === null ? 1 : view.scale * factor)
        );
    }

    function reset() {
        interruptRef.current?.();
        setViewport(INITIAL_VIEWPORT);
    }

    useEffect(() => {
        if (!containerRef.current) return;
        const surface = containerRef.current;
        let space = false;
        let primaryDown = false;
        let mouse: Point | null = null;
        let finger: Point | null = null;
        let pinch: Pinch | null = null;
        let navigatingTouch = false;
        const interrupt = () => interruptRef.current?.();

        function stopNavigation() {
            mouse = null;
            finger = null;
            pinch = null;
            navigatingTouch = false;
            space = false;
            primaryDown = false;
            setSpaceHeld(false);
            setPanning(false);
        }

        function blur() {
            stopNavigation();
            interrupt();
        }

        function keyDown(event: KeyboardEvent) {
            if (
                event.code !== "Space" ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey
            )
                return;
            const target = event.target;
            if (
                target instanceof HTMLElement &&
                (target.isContentEditable ||
                    target.closest("input,textarea,select,.properties button"))
            )
                return;
            event.preventDefault();
            if (space || event.repeat) return;
            space = true;
            setSpaceHeld(true);
            interrupt();
        }

        function keyUp(event: KeyboardEvent) {
            if (event.code !== "Space") return;
            space = false;
            setSpaceHeld(false);
        }

        function wheel(event: WheelEvent) {
            event.preventDefault();
            if (mouse || navigatingTouch) return;
            interrupt();
            const bounds = surface.getBoundingClientRect();
            const unit =
                event.deltaMode === 1
                    ? 16
                    : event.deltaMode === 2
                      ? bounds.height
                      : 1;
            const dx = event.deltaX * unit;
            const dy = event.deltaY * unit;
            if (event.ctrlKey || event.metaKey) {
                const anchor = clientToScreen(event, bounds);
                const factor = Math.exp(-dy * 0.005);
                setViewport((view) =>
                    zoomAt(view, anchor, view.scale * factor)
                );
            } else if (event.shiftKey) {
                setViewport((view) => panBy(view, -(dx || dy), 0));
            } else {
                setViewport((view) => panBy(view, -dx, -dy));
            }
        }
        // Capture pan gestures before Konva can start a shape drag or a click.
        function mouseDown(event: MouseEvent) {
            if (
                event.button === 0 &&
                !space &&
                tool !== "Hand" &&
                !mouse &&
                !navigatingTouch
            ) {
                primaryDown = true;
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            if (event.button > 1 || navigatingTouch) return;
            interrupt();
            mouse = { x: event.clientX, y: event.clientY };
            setPanning(true);
        }

        function mouseMove(event: MouseEvent) {
            // A release outside the window can leave a draft without a mouseup.
            if (primaryDown && !(event.buttons & 1)) {
                primaryDown = false;
                interrupt();
            }
            if (!mouse) return;
            event.stopPropagation();
            // The buttons mask uses 1 for left and 4 for middle.
            if (!(event.buttons & 5)) {
                mouse = null;
                setPanning(false);
                return;
            }
            // Dragging moves the Stage by the screen delta, regardless of scale.
            const dx = event.clientX - mouse.x;
            const dy = event.clientY - mouse.y;
            mouse = { x: event.clientX, y: event.clientY };
            setViewport((view) => panBy(view, dx, dy));
        }

        function mouseUp(event: MouseEvent) {
            const wasPressed = primaryDown;
            primaryDown = false;
            if (mouse) {
                event.stopPropagation();
                mouse = null;
                setPanning(false);
            } else if (
                wasPressed &&
                event.target instanceof Node &&
                !surface.contains(event.target)
            ) {
                interrupt();
            }
        }

        function touchStart(event: TouchEvent) {
            const touches = event.touches;
            if (touches.length < 2 && tool !== "Hand" && !navigatingTouch)
                return;
            event.preventDefault();
            event.stopPropagation();
            interrupt();
            navigatingTouch = true;
            setPanning(true);
            const bounds = surface.getBoundingClientRect();
            if (touches.length >= 2) {
                pinch = measurePinch(touches, bounds);
                finger = null;
            } else finger = clientToScreen(touches[0], bounds);
        }

        function touchMove(event: TouchEvent) {
            if (!navigatingTouch) return;
            event.preventDefault();
            event.stopPropagation();
            const bounds = surface.getBoundingClientRect();
            if (event.touches.length >= 2 && pinch) {
                const previous = pinch;
                const next = measurePinch(event.touches, bounds);
                const ratio = next.distance / previous.distance;
                setViewport((view) =>
                    zoomAt(
                        view,
                        previous.center,
                        view.scale * ratio,
                        next.center
                    )
                );
                pinch = next;
            } else if (finger && event.touches.length === 1) {
                const previous = finger;
                const next = clientToScreen(event.touches[0], bounds);
                setViewport((view) =>
                    panBy(view, next.x - previous.x, next.y - previous.y)
                );
                finger = next;
            }
        }

        function touchEnd(event: TouchEvent) {
            if (event.type === "touchcancel") interrupt();
            if (!navigatingTouch) return;
            event.stopPropagation();
            // Never resume a drawing with the finger left after a pinch.
            pinch =
                event.touches.length >= 2
                    ? measurePinch(
                          event.touches,
                          surface.getBoundingClientRect()
                      )
                    : null;
            finger = null;
            if (!event.touches.length) {
                navigatingTouch = false;
                setPanning(false);
            }
        }

        const controller = new AbortController();
        const options = {
            capture: true,
            passive: false,
            signal: controller.signal,
        };
        window.addEventListener("keydown", keyDown, options);
        window.addEventListener("keyup", keyUp, options);
        window.addEventListener("blur", blur, { signal: controller.signal });
        window.addEventListener("mousemove", mouseMove, options);
        window.addEventListener("mouseup", mouseUp, options);
        surface.addEventListener("wheel", wheel, options);
        surface.addEventListener("mousedown", mouseDown, options);
        surface.addEventListener("touchstart", touchStart, options);
        surface.addEventListener("touchmove", touchMove, options);
        surface.addEventListener("touchend", touchEnd, options);
        surface.addEventListener("touchcancel", touchEnd, options);
        return () => {
            controller.abort();
            stopNavigation();
        };
    }, [containerRef, tool, toolSession]);

    const cursor = panning
        ? "grabbing"
        : spaceHeld || tool === "Hand"
          ? "grab"
          : "default";
    return { viewport, interruptRef, cursor, zoom, reset };
}
