import { redirect } from "next/navigation";
import { request } from "@/lib/api";
import RoomBrowser from "./RoomBrowser";

export default async function RoomList() {
    const { status, result } = await request("room");
    if (status === 401) redirect("/signin?next=%2Finside");
    const rooms = result?.data?.rooms;
    if (status !== 200 || !result?.success || !Array.isArray(rooms)) {
        return (
            <p role="alert">
                Couldn’t load your rooms.{" "}
                <a href="/inside" className="text-link">
                    Try again
                </a>
            </p>
        );
    }
    return <RoomBrowser rooms={rooms} />;
}
