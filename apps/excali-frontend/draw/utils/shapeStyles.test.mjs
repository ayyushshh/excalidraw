import test from "node:test";
import assert from "node:assert/strict";
import {
    applyStyle,
    capabilities,
    defaultStyle,
    styleOf,
    cornerRadius,
    opacityOf,
    reorder,
    strokeProps,
} from "./shapeStyles.ts";
import { outline } from "./outline.ts";

const rect = {
    id: "r1",
    type: "rect",
    x: 20,
    y: 30,
    width: 200,
    height: 110,
    color: "#223344",
};
const style = {
    ...defaultStyle("dark"),
    strokeWidth: 5,
    strokeStyle: "dashed",
    fill: "#ffc9c9",
    roughness: "cartoonist",
    opacity: 0,
};

test("old shape data keeps its color and receives missing defaults", () => {
    assert.equal(styleOf(rect).color, rect.color);
    assert.equal(styleOf(rect).fill, "transparent");
    assert.equal(styleOf(rect).strokeWidth, 2);
    assert.equal(styleOf(rect).opacity, 100);
    assert.notEqual(defaultStyle("dark").color, defaultStyle("light").color);
});

test("every kind stores only supported properties", () => {
    for (const [type, keys] of Object.entries(capabilities)) {
        const shape = applyStyle({ type, id: "a" }, style);
        assert.deepEqual(
            Object.keys(shape).sort(),
            ["type", "id", ...keys].sort()
        );
    }
    assert.deepEqual(capabilities.image, ["opacity"]);
    assert.ok(!capabilities.pencil.includes("roughness"));
    assert.ok(!capabilities.arrow.includes("fill"));
    assert.ok(!capabilities.circle.includes("edge"));
    assert.ok(!capabilities.text.includes("strokeWidth"));
});

test("selected updates preserve dimensions and independent defaults", () => {
    const first = applyStyle(rect, style);
    const second = applyStyle({ ...rect, id: "r2" }, style);
    const changed = applyStyle(first, {
        color: "#ab2345",
        opacity: 30,
        fontSize: 36,
    });
    assert.equal(second.opacity, 0);
    assert.equal(first.color, style.color);
    assert.deepEqual(changed, { ...first, color: "#ab2345", opacity: 30 });
    assert.equal(styleOf(second).opacity, 0);
    assert.equal(opacityOf(0), 0);
    assert.equal(opacityOf(30), 0.3);
    assert.equal(opacityOf(100), 1);
});

test("dash, width and edge presets map to rendering properties", () => {
    assert.equal(strokeProps(style).strokeWidth, 5);
    assert.deepEqual(strokeProps(defaultStyle("light")).dash, []);
    assert.ok(
        strokeProps(style).dash[0] >
            strokeProps({ ...style, strokeStyle: "dotted" }).dash[0]
    );
    assert.equal(cornerRadius(style, 10, 40), 5);
    assert.equal(cornerRadius({ ...style, edge: "sharp" }, 10, 40), 0);
});

test("layer operations keep references and respect boundaries", () => {
    const shapes = ["a", "b", "c", "d"].map((id) => ({ ...rect, id }));
    for (const [move, expected] of Object.entries({
        back: "cabd",
        backward: "acbd",
        forward: "abdc",
        front: "abdc",
    })) {
        const sorted = reorder(shapes, "c", move);
        assert.equal(sorted.map((s) => s.id).join(""), expected);
        assert.equal(sorted[expected.indexOf("c")], shapes[2]);
    }
    assert.equal(reorder(shapes, "b", "front")[3], shapes[1]);
    assert.equal(reorder(shapes, "a", "backward"), shapes);
    assert.equal(reorder(shapes, "d", "forward"), shapes);
    assert.equal(shapes[2].id, "c");
});

function commands(shape, level) {
    const calls = [];
    const context = new Proxy(
        {},
        {
            get:
                (_, key) =>
                (...args) =>
                    calls.push([key, ...args]),
        }
    );
    outline(shape, 10, level)(context, {});
    return calls;
}

test("hand-drawn paths are deterministic and stay local as the shape moves", () => {
    for (const type of ["rect", "circle", "diamond", "line", "arrow"]) {
        const shape = { ...rect, type, x1: 0, y1: 20, x2: 135, y2: 124 };
        const moved = { ...shape, x: 200, y: -80, x1: 200, x2: 335 };
        assert.deepEqual(commands(shape, "artist"), commands(moved, "artist"));
        assert.notDeepEqual(
            commands(shape, "artist"),
            commands(shape, "cartoonist")
        );
        assert.notDeepEqual(
            commands(shape, "artist"),
            commands({ ...shape, id: "another" }, "artist")
        );
    }
    assert.equal(outline(rect, 10, "architect"), undefined);
    assert.equal(outline({ ...rect, type: "pencil" }, 0, "artist"), undefined);
});
