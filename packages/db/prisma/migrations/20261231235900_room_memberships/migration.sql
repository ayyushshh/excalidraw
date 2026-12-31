-- Keep ownership on Room. Only non-owners need membership rows.
BEGIN;

CREATE TABLE "RoomMembership" (
    "userId" TEXT NOT NULL,
    "roomId" INTEGER NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RoomMembership_pkey" PRIMARY KEY ("userId", "roomId"),
    CONSTRAINT "RoomMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RoomMembership_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "RoomMembership_roomId_idx" ON "RoomMembership"("roomId");
CREATE INDEX "Room_adminId_idx" ON "Room"("adminId");

COMMIT;
