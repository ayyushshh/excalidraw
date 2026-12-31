import { test } from "node:test";
import assert from "node:assert/strict";
import { roomKey, readRoom, saveRoom } from "./roomStorage.ts";
import {
    arrowMiddle,
    bendArrow,
    moveEndpoint,
    transformShape,
} from "./geometry.ts";
import { arrowPoints, outline } from "./outline.ts";
import { cloneShapes } from "./clipboard.ts";
import { historyReducer, initialHistory } from "./history.ts";

function memoryStorage() {
    const data = new Map();
    return {
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => data.set(key, value),
    };
}
const arrow = {
    id: "a",
    type: "arrow",
    x1: -10,
    y1: 20,
    x2: 110,
    y2: 20,
    color: "#345678",
    strokeWidth: 2,
    strokeStyle: "dashed",
};
const middle = { x: 50, y: -40 };
const curved = bendArrow(arrow, middle, 1);
const box = { x: 4, y: 17, width: 24, height: 10, color: "red" };

test("fresh reads after saving and clearing a room never affect another room", () => {
    const storage = memoryStorage();
    assert.deepEqual(readRoom(storage, "one"), []);
    saveRoom(storage, "one", [curved]);
    saveRoom(storage, "two", [arrow]);
    assert.deepEqual(readRoom(storage, "one"), [curved]);
    saveRoom(storage, "one", []);
    assert.deepEqual(readRoom(storage, "one"), []);
    assert.deepEqual(readRoom(storage, "two"), [arrow]);
});
test("all eight shape types round-trip in layer order with independent data", () => {
    const storage = memoryStorage();
    const scene = [
        ...["rect", "circle", "diamond"].map((type) => ({
            ...box,
            id: type,
            type,
        })),
        { ...arrow, id: "l", type: "line" },
        curved,
        {
            id: "p",
            type: "pencil",
            x: 0,
            y: 3,
            points: [0, 0, 15, 20],
            strokeWidth: 3,
            color: "white",
        },
        {
            id: "t",
            type: "text",
            x: 8,
            y: 2,
            text: "notes",
            fontSize: 18,
            fontWeight: "bold",
            color: "black",
        },
        { ...box, id: "i", type: "image", src: "data:image/png;base64,abc" },
    ];
    saveRoom(storage, "study", scene);
    const restored = readRoom(storage, "study");
    assert.deepEqual(restored, scene);
    assert.notEqual(restored[4].bend, curved.bend);
    assert.deepEqual(arrowPoints(restored[4]), arrowPoints(curved));
});
test("corrupt JSON, invalid geometry, unsupported shapes and duplicate IDs are rejected without altering storage", () => {
    const storage = memoryStorage();
    for (const raw of [
        "{",
        "null",
        "[{}]",
        JSON.stringify([{ ...arrow, bend: { x: 12 } }]),
        JSON.stringify([arrow, arrow]),
        JSON.stringify([{ ...box, type: "unknown", id: "x" }]),
    ]) {
        storage.setItem(roomKey("bad"), raw);
        assert.throws(() => readRoom(storage, "bad"));
        assert.equal(storage.getItem(roomKey("bad")), raw);
    }
});
test("storage access and quota errors reach the caller", () => {
    assert.throws(
        () =>
            readRoom(
                {
                    getItem() {
                        throw Error("blocked");
                    },
                },
                "a"
            ),
        /blocked/
    );
    assert.throws(
        () =>
            saveRoom(
                {
                    setItem() {
                        throw Error("quota");
                    },
                },
                "b",
                [arrow]
            ),
        /quota/
    );
});
test("the center lies on the rounded stroke with fixed ends and an outgoing tangent", () => {
    assert.deepEqual(arrowPoints(arrow), [0, 0, 120, 0]);
    assert.deepEqual(arrowMiddle(curved), middle);
    assert.deepEqual(curved, { ...arrow, bend: { x: 0, y: -60 } });
    for (const roughness of ["architect", "artist", "cartoonist"]) {
        const shape = { ...curved, roughness };
        const points = arrowPoints(shape);
        assert.equal(outline(shape, 0, roughness), undefined);
        assert.deepEqual(points.slice(0, 2), [0, 0]);
        assert.deepEqual(points.slice(-2), [120, 0]);
        const center = points.length / 2 - 1;
        assert.deepEqual(points.slice(center, center + 2), [60, -60]);
        assert.ok(points.at(-3) < 0);
        assert.ok(points.at(-4) < 120);
    }
});
test("the snap distance is four screen pixels at any zoom", () => {
    assert.deepEqual(bendArrow(curved, { x: 50, y: 22 }, 2), arrow);
    assert.equal(bendArrow(curved, { x: 50, y: 23 }, 2).bend.y, 3);
    assert.equal(bendArrow(curved, middle, 1), curved);
});
test("bend survives copy, group drag, nonuniform resize and endpoint edits", () => {
    const [copy] = cloneShapes([curved], 20, () => "copy");
    assert.deepEqual(arrowMiddle(copy), { x: 70, y: -20 });
    const moved = transformShape(curved, {
        x: 10,
        y: 40,
        scaleX: 1,
        scaleY: 1,
    });
    assert.deepEqual(arrowMiddle(moved), arrowMiddle(copy));
    const stretched = transformShape(
        { ...curved, bend: { x: -10, y: -60 } },
        { x: 0, y: 0, scaleX: 2, scaleY: 3 }
    );
    assert.deepEqual(arrowMiddle(stretched), { x: 100, y: -180 });
    const edited = moveEndpoint(curved, "end", { x: -30, y: 100 });
    assert.deepEqual(edited, { ...curved, x2: -30, y2: 100 });
});
test("restoration is the starting scene and one bend drag undoes in a single step", () => {
    const start = { ...initialHistory, present: [arrow] };
    const gesture = Symbol();
    const first = historyReducer(start, {
        type: "edit",
        gesture,
        update: [curved],
    });
    const last = historyReducer(first, {
        type: "edit",
        gesture,
        update: [bendArrow(curved, { x: 0, y: 50 }, 1)],
    });
    const undone = historyReducer(last, { type: "undo" });
    assert.deepEqual(undone.present, [arrow]);
    assert.equal(undone.past.length, 0);
    assert.deepEqual(
        historyReducer(undone, { type: "redo" }).present,
        last.present
    );
});
