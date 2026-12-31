import assert from "node:assert/strict";
import test from "node:test";
import {
    clientToScreen,
    screenCenter,
    worldToScreen,
    screenToWorld,
    zoomAt,
    panBy,
    INITIAL_VIEWPORT,
} from "./coordinates.ts";

const view = { x: -250, y: 180, scale: 2.5 };
function close(actual, expected) {
    assert.ok(Math.abs(actual.x - expected.x) < 1e-8);
    assert.ok(Math.abs(actual.y - expected.y) < 1e-8);
}

test("client coordinates account for the container offset", () => {
    close(
        clientToScreen({ clientX: 80, clientY: 200 }, { left: 15, top: 20 }),
        { x: 65, y: 180 }
    );
});

test("world and screen round-trip even at negative coordinates", () => {
    const point = { x: -120.5, y: 80 };
    close(worldToScreen(point, view), { x: -551.25, y: 380 });
    close(screenToWorld(worldToScreen(point, view), view), point);
});

test("zoom preserves the pointer at both limits and intermediate scales", () => {
    const pointer = { x: 316, y: 81 };
    const world = screenToWorld(pointer, view);
    for (const [request, scale] of [
        [0.01, 0.1],
        [1.3, 1.3],
        [50, 5],
    ]) {
        const next = zoomAt(view, pointer, request);
        assert.equal(next.scale, scale);
        close(worldToScreen(world, next), pointer);
    }
});

test("pinch zoom moves the anchor to the new midpoint", () => {
    const from = { x: 90, y: 20 },
        to = { x: 120, y: 70 };
    close(
        worldToScreen(screenToWorld(from, view), zoomAt(view, from, 3, to)),
        to
    );
});

test("pan uses screen pixels in all directions without changing scale", () => {
    for (const [dx, dy] of [
        [10000, 0],
        [-10000, 0],
        [0, 10000],
        [0, -10000],
    ]) {
        const next = panBy(view, dx, dy);
        close(next, { x: view.x + dx, y: view.y + dy });
        assert.equal(next.scale, view.scale);
        assert.deepEqual(panBy(next, -dx, -dy), view);
    }
});

test("image center and zoom reset preserve the visible world center", () => {
    const center = screenCenter({ width: 800, height: 600 });
    const imageCenter = screenToWorld(center, view);
    close(imageCenter, { x: 260, y: 48 });
    const next = zoomAt(view, center, 1);
    close(worldToScreen(imageCenter, next), center);
    assert.notDeepEqual(next, INITIAL_VIEWPORT);
});
