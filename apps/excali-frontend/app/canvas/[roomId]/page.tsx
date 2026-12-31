import JoinFromLink from "@/components/editor/JoinFromLink";
import RoomEditor from "@/components/editor/RoomEditor";
import SessionWatch from "@/components/shared/SessionWatch";
import Unavailable from "@/components/shared/Unavailable";
import { request, requireUser } from "@/lib/api";
import { roomName, roomPath, validRoom } from "@/lib/rooms";
import { redirect } from "next/navigation";
export default async function Canvas({
    params,
}: PageProps<"/canvas/[roomId]">) {
    const roomId = roomName((await params).roomId);
    const path = roomPath(roomId);
    const user = await requireUser(path);
    if (user === "unavailable") return <Unavailable />;
    if (!validRoom(roomId)) return <Unavailable missing />;
    const { status, result } = await request(
        "room/" + encodeURIComponent(roomId)
    );
    if (status === 401) redirect("/signin?next=" + encodeURIComponent(path));
    if (status !== 200) return <Unavailable />;
    if (!result?.success || result.data?.slug !== roomId)
        return <Unavailable missing />;
    return (
        <>
            <SessionWatch />
            {result.data.needsJoin && (
                <JoinFromLink key={roomId} slug={roomId} />
            )}
            <RoomEditor key={roomId} roomId={roomId} name={user.name} />
        </>
    );
}
