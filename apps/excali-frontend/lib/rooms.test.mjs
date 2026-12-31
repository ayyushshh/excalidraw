import { test } from "node:test";
import assert from "node:assert/strict";
import { destination, roomName, roomPath, validRoom } from "./rooms.ts";

test("a room invitation survives the sign-in redirect", () => {
    for (const name of [
        "Workshop A",
        "whiteboard-1",
        "ideas #2",
        "100%",
        "演示",
    ]) {
        assert.equal(destination(roomPath(name)), roomPath(name));
    }
});
test("redirects stay inside the app and reject malformed slugs", () => {
    for (const path of [
        "https://example.com",
        "//example.com",
        "/canvas/..",
        "/canvas/%2f",
        "/canvas/%",
        "/canvas/",
        "/canvas/a/b",
        "/canvas/%5Cfoo",
        null,
    ]) {
        assert.equal(destination(path), "/inside");
    }
});
test("create and join accept room names but reject path segments", () => {
    assert.ok(validRoom("Design team"));
    for (const name of [".", "..", "a/b", "a\\b", ""])
        assert.equal(validRoom(name), false);
});

test("encoded route segments decode exactly once before the Express lookup", () => {
    assert.equal(roomName("Inklet%20UI%20Test"), "Inklet UI Test");
    assert.equal(roomName("100%2520"), "100%20");
    assert.equal(roomName("%"), "");
});
