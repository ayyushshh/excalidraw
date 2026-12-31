import type { Point } from "../types";

export type Viewport = Point & { scale: number };
export const INITIAL_VIEWPORT: Viewport = { x: 0, y: 0, scale: 1 };
export const MIN_SCALE = 0.1;
export const MAX_SCALE = 5;

// Client pixels start at the browser window. Screen pixels start at the Stage.
export function clientToScreen(
    client: { clientX: number; clientY: number },
    bounds: Pick<DOMRect, "left" | "top">
): Point {
    return { x: client.clientX - bounds.left, y: client.clientY - bounds.top };
}

export function screenCenter(size: { width: number; height: number }): Point {
    return { x: size.width / 2, y: size.height / 2 };
}

// The Stage scales world coordinates, then translates them in screen pixels.
export function worldToScreen(world: Point, view: Viewport): Point {
    return {
        x: world.x * view.scale + view.x,
        y: world.y * view.scale + view.y,
    };
}

export function screenToWorld(screen: Point, view: Viewport): Point {
    return {
        x: (screen.x - view.x) / view.scale,
        y: (screen.y - view.y) / view.scale,
    };
}

export function panBy(view: Viewport, dx: number, dy: number): Viewport {
    return { ...view, x: view.x + dx, y: view.y + dy };
}

export function zoomAt(
    view: Viewport,
    anchor: Point,
    requestedScale: number,
    nextAnchor = anchor
): Viewport {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, requestedScale));
    const world = screenToWorld(anchor, view);
    // Solve screen = world * scale + offset so the same point stays under
    // the pointer (or follows the moving midpoint of a pinch).
    return {
        scale,
        x: nextAnchor.x - world.x * scale,
        y: nextAnchor.y - world.y * scale,
    };
}
