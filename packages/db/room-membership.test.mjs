import assert from "node:assert/strict";
import test from "node:test";
import { joinRoom, listRooms } from "./src/rooms.ts";

// Opt in explicitly. The whole fixture runs inside a transaction that always rolls back.
test(
    "owners, members and outsiders see only their own rooms",
    { skip: process.env.TEST_ROOM_DB !== "1" },
    async () => {
        const { default: db } = await import("./src/index.ts");
        const rollback = new Error("Rollback test fixtures");
        try {
            await assert.rejects(
                db.$transaction(
                    async (tx) => {
                        const key = crypto.randomUUID();
                        const [owner, member, outsider] = await Promise.all(
                            ["owner", "member", "outsider"].map((name) =>
                                tx.user.create({
                                    data: {
                                        name,
                                        email: key + name + "@example.invalid",
                                        password: "unusable-test-hash",
                                    },
                                })
                            )
                        );
                        const shared = await tx.room.create({
                            data: { slug: key, adminId: owner.id },
                        });
                        const mine = await tx.room.create({
                            data: { slug: key + "-mine", adminId: member.id },
                        });
                        assert.deepEqual(await listRooms(tx, outsider.id), []);
                        assert.equal(
                            await joinRoom(tx, member.id, key + "-missing"),
                            null
                        );
                        await joinRoom(tx, owner.id, shared.slug);
                        await joinRoom(tx, member.id, shared.slug);
                        await joinRoom(tx, member.id, shared.slug);
                        assert.equal(
                            await tx.roomMembership.count({
                                where: { roomId: shared.id },
                            }),
                            1
                        );
                        const rooms = await listRooms(tx, member.id);
                        assert.equal(rooms.length, 2);
                        assert.equal(
                            rooms.find((room) => room.id === shared.id).role,
                            "joined"
                        );
                        assert.equal(
                            rooms.find((room) => room.id === mine.id).role,
                            "created"
                        );
                        assert.ok(rooms[0].addedAt >= rooms[1].addedAt);
                        assert.deepEqual(
                            (await listRooms(tx, owner.id)).map((room) => [
                                room.id,
                                room.role,
                            ]),
                            [[shared.id, "created"]]
                        );
                        assert.deepEqual(await listRooms(tx, outsider.id), []);
                        throw rollback;
                    },
                    { timeout: 90000, maxWait: 15000 }
                ),
                (error) => error === rollback
            );
        } finally {
            await db.$disconnect();
        }
    }
);
