import { test } from "node:test";
import assert from "node:assert/strict";
import {
    normalizeBox,
    containsBox,
    moveEndpoint,
    transformShape,
} from "./geometry.ts";
import { defaultStyle, selectionStyles } from "./shapeStyles.ts";
import { worldToScreen, screenToWorld } from "./coordinates.ts";

const arrow = {
    type: "arrow",
    id: "a",
    x1: -10,
    y1: 20,
    x2: 70,
    y2: -5,
    strokeWidth: 5,
    opacity: 60,
    color: "#887766",
    strokeStyle: "dashed",
    roughness: "artist",
};
const rect = {
    type: "rect",
    id: "b",
    x: 10,
    y: 10,
    width: 50,
    height: 20,
    fill: "#ffffff",
    color: "#123456",
};
test("full containment uses normalized bounds in all four directions", () => {
    for (const x of [-60, 60])
        for (const y of [-30, 30]) {
            const outer = normalizeBox({ x, y }, { x: -x, y: -y });
            assert.equal(containsBox(outer, rect), true);
            assert.equal(containsBox(outer, { ...rect, width: 51 }), false);
            assert.equal(containsBox(outer, { ...rect, y: -31 }), false);
        }
});
test("endpoints change independently and reject zero length", () => {
    const next = moveEndpoint(arrow, "end", { x: -100, y: 40 });
    assert.deepEqual(next, { ...arrow, x2: -100, y2: 40 });
    assert.deepEqual(moveEndpoint(next, "start", { x: 40, y: 50 }), {
        ...next,
        x1: 40,
        y1: 50,
    });
    assert.equal(moveEndpoint(next, "start", { x: -100, y: 40 }), next);
    const line = { ...arrow, type: "line" };
    assert.equal(moveEndpoint(line, "end", { x: line.x1, y: line.y1 }), line);
});
test("group movement preserves local points and relative positions", () => {
    const pencil = {
        type: "pencil",
        id: "p",
        x: -6,
        y: 9,
        points: [0, 0, -10, 14, 16, -21],
        color: "red",
        strokeWidth: 2,
    };
    const moved = transformShape(pencil, {
        x: 14,
        y: -11,
        scaleX: 1,
        scaleY: 1,
    });
    const movedRect = transformShape(rect, {
        x: 30,
        y: -10,
        scaleX: 1,
        scaleY: 1,
    });
    assert.equal(moved.points, pencil.points);
    assert.equal(movedRect.x - moved.x, rect.x - pencil.x);
    assert.equal(movedRect.y - moved.y, rect.y - pencil.y);
    assert.deepEqual(
        transformShape(pencil, { x: 0, y: 0, scaleX: 2, scaleY: 3 }).points,
        [0, 0, -20, 42, 32, -63]
    );
});
test("group transform snapshots preserve styles and scale local geometry", () => {
    const t = { x: 10, y: 32, scaleX: 2, scaleY: 3 };
    assert.deepEqual(transformShape(arrow, t), {
        ...arrow,
        x1: 10,
        y1: 32,
        x2: 170,
        y2: -43,
    });
    assert.deepEqual(transformShape(rect, t), {
        ...rect,
        x: 10,
        y: 32,
        width: 100,
        height: 60,
    });
    const label = { type: "text", fontFamily: "mono", fontSize: 18 };
    assert.deepEqual(transformShape(label, t), {
        ...label,
        x: 10,
        y: 32,
        fontSize: 54,
    });
});
test("mixed controls only include properties supported by every shape", () => {
    const { keys, mixed } = selectionStyles([rect, arrow]);
    assert.ok(keys.includes("color") && keys.includes("roughness"));
    assert.ok(!keys.includes("fill") && !keys.includes("edge"));
    assert.ok(mixed.has("color") && mixed.has("opacity"));
    assert.deepEqual(selectionStyles([rect, arrow, { type: "image" }]).keys, [
        "opacity",
    ]);
});
test("zoomed endpoint positions round-trip through the viewport", () => {
    const view = { x: 145, y: -70, scale: 2.5 },
        screen = { x: 100, y: 300 };
    const moved = moveEndpoint(arrow, "end", screenToWorld(screen, view));
    assert.deepEqual(worldToScreen({ x: moved.x2, y: moved.y2 }, view), screen);
});
test("handwriting is the default while explicit font families win", () => {
    assert.equal(defaultStyle("light").fontFamily, "handwritten");
    assert.equal(
        selectionStyles([{ type: "text", fontFamily: "sans" }]).first
            .fontFamily,
        "sans"
    );
});
