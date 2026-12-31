import { test } from "node:test";
import assert from "node:assert/strict";
import { historyReducer, initialHistory } from "./history.ts";
import { cloneShapes, selectedShapes } from "./clipboard.ts";

const box = {
    type: "rect",
    id: "a",
    x: 5,
    y: 10,
    width: 10,
    height: 25,
    color: "red",
};
const arrow = {
    type: "arrow",
    id: "b",
    x1: -2,
    y1: 7,
    x2: 20,
    y2: 5,
    strokeWidth: 3,
    color: "blue",
};
const path = {
    type: "pencil",
    id: "c",
    x: 0,
    y: 9,
    points: [0, 0, -4, 9],
    color: "green",
    strokeWidth: 2,
};
const scene = [box, arrow, path];
const edit = (state, update, gesture = null) =>
    historyReducer(state, { type: "edit", update, gesture });
const undo = (state) => historyReducer(state, { type: "undo" });
const redo = (state) => historyReducer(state, { type: "redo" });
const start = edit(initialHistory, scene);

test("one erase gesture can remove every shape and undo in one step", () => {
    const swipe = Symbol();
    const end = edit(edit(start, [box, path], swipe), [], swipe);
    assert.equal(undo(end).present, scene);
    assert.deepEqual(redo(undo(end)).present, []);
    assert.equal(undo(initialHistory), initialHistory);
    assert.equal(redo(end), end);
});
test("separate gestures, no-op edits and branching preserve the right snapshots", () => {
    const first = edit(start, [box, arrow], Symbol());
    const second = edit(first, [arrow], Symbol());
    const back = undo(second);
    assert.equal(back.present, first.present);
    assert.equal(edit(back, [{ ...box }, arrow]), back);
    assert.equal(redo(back).present, second.present);
    const branch = edit(back, (current) => current.toReversed());
    assert.equal(redo(branch), branch);
    assert.equal(undo(branch).present, first.present);
});
test("a group paste is independent, in layer order and reversible as one edit", () => {
    const source = selectedShapes(scene, ["c", "b", "a"]);
    let id = 0;
    const copies = cloneShapes(source, 10, () => String(++id));
    assert.deepEqual(copies, [
        { ...box, id: "1", x: 15, y: 20 },
        { ...arrow, id: "2", x1: 8, y1: 17, x2: 30, y2: 15 },
        { ...path, id: "3", x: 10, y: 19 },
    ]);
    assert.notEqual(copies[2].points, path.points);
    const pasted = edit(start, (current) => [...current, ...copies]);
    assert.equal(undo(pasted).present, scene);
    assert.equal(redo(undo(pasted)).present, pasted.present);
});
test("text and image clipboard survives deletion with styling and source intact", () => {
    const items = [
        {
            id: "i",
            type: "image",
            x: 5,
            y: 2,
            width: 15,
            height: 9,
            src: "data:image/png;base64,abc",
            opacity: 50,
        },
        {
            id: "t",
            type: "text",
            x: 10,
            y: 3,
            text: "notes",
            fontSize: 18,
            fontWeight: "bold",
            color: "red",
        },
    ];
    const saved = selectedShapes(items, ["t", "i"]);
    const empty = edit(edit(initialHistory, items), []);
    const restored = edit(
        empty,
        cloneShapes(saved, 20, () => crypto.randomUUID())
    );
    assert.equal(restored.present[0].src, items[0].src);
    assert.equal(restored.present[1].fontWeight, "bold");
    assert.equal(restored.present[1].text, "notes");
    assert.notEqual(restored.present[0].id, items[0].id);
    assert.deepEqual(undo(restored).present, []);
});
test("history retains at most 100 previous drawings", () => {
    let state = initialHistory;
    for (let x = 0; x < 120; x++) state = edit(state, [{ ...box, x }]);
    assert.equal(state.past.length, 100);
    assert.equal(state.past[0][0].x, 19);
});
