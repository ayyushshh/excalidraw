"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, PanelsTopLeft, PenLine, UsersRound } from "lucide-react";
import { roomPath, type DashboardRoom } from "@/lib/rooms";

const filters = ["All", "Created", "Joined"] as const;
const dateFormat = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
});

export default function RoomBrowser({ rooms }: { rooms: DashboardRoom[] }) {
    const [filter, setFilter] = useState<(typeof filters)[number]>("All");
    const visible = rooms.filter(
        (room) => filter === "All" || room.role === filter.toLowerCase()
    );
    return (
        <>
            <div
                className="room-filters"
                role="group"
                aria-label="Filter your rooms"
            >
                {filters.map((label) => (
                    <button
                        type="button"
                        key={label}
                        aria-pressed={filter === label}
                        onClick={() => setFilter(label)}
                    >
                        {label}
                    </button>
                ))}
            </div>
            {visible.length === 0 ? (
                <div className="empty-rooms" role="status">
                    <PanelsTopLeft size={30} strokeWidth={1.6} />
                    <strong>
                        {filter === "All"
                            ? "No rooms yet"
                            : "No " + filter.toLowerCase() + " rooms yet"}
                    </strong>
                    <p>
                        {filter === "All"
                            ? "Create or join a room to find it here."
                            : filter === "Created"
                              ? "Start a new room to see it here."
                              : "Join someone else’s room to see it here."}
                    </p>
                </div>
            ) : (
                <ul className="room-list">
                    {visible.map((room) => {
                        const created = room.role === "created";
                        const Icon = created ? PenLine : UsersRound;
                        return (
                            <li key={room.id}>
                                <Link
                                    href={roomPath(room.slug)}
                                    prefetch={false}
                                >
                                    <span className={"room-icon " + room.role}>
                                        <Icon size={18} />
                                    </span>
                                    <span className="room-name">
                                        <strong title={room.slug}>
                                            {room.slug}
                                        </strong>
                                        <span>
                                            {created ? "Created" : "Joined"}{" "}
                                            <time dateTime={room.addedAt}>
                                                {dateFormat.format(
                                                    new Date(room.addedAt)
                                                )}
                                            </time>
                                        </span>
                                    </span>
                                    <ArrowUpRight
                                        size={17}
                                        aria-hidden="true"
                                    />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}
