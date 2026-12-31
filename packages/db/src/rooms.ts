import type { Prisma } from "@prisma/client";

type RoomStore = Pick<Prisma.TransactionClient, "room" | "roomMembership">;

export async function joinRoom(db: RoomStore, userId: string, slug: string) {
    const room = await db.room.findUnique({
        where: { slug },
        select: { id: true, slug: true, adminId: true },
    });
    if (!room) return null;

    // Ownership already puts the room on the dashboard. Rejoining preserves the first join date.
    if (room.adminId !== userId) {
        await db.roomMembership.createMany({
            data: [{ userId, roomId: room.id }],
            skipDuplicates: true,
        });
    }
    return { id: room.id, slug: room.slug };
}

export async function listRooms(db: RoomStore, userId: string) {
    const rooms = await db.room.findMany({
        where: {
            OR: [{ adminId: userId }, { memberships: { some: { userId } } }],
        },
        select: {
            id: true,
            slug: true,
            adminId: true,
            createdAt: true,
            memberships: { where: { userId }, select: { joinedAt: true } },
        },
    });
    // Show the newest creation or first join, even when the joined room is much older.
    return rooms
        .map(({ id, slug, adminId, createdAt, memberships }) => {
            const created = adminId === userId;
            return {
                id,
                slug,
                role: created ? "created" : "joined",
                addedAt: created
                    ? createdAt
                    : (memberships[0]?.joinedAt ?? createdAt),
            };
        })
        .sort(
            (a, b) => b.addedAt.getTime() - a.addedAt.getTime() || b.id - a.id
        );
}
