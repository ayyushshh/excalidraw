"use client";
import { ArrowLeft, Link2 } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import Account from "../shared/Account";
export default function RoomMenu({
    room,
    name,
}: {
    room: string;
    name: string;
}) {
    const [status, setStatus] = useState("");
    async function copy() {
        try {
            await navigator.clipboard.writeText(location.href);
            setStatus("Room link copied. Drawings stay local.");
        } catch {
            setStatus("Copy the room URL from your address bar.");
        }
    }
    return (
        <>
            <div className="surface room-menu">
                <Link
                    className="icon-btn"
                    href="/inside"
                    title="Back to dashboard"
                    aria-label="Back to dashboard"
                >
                    <ArrowLeft size={17} />
                </Link>
                <strong title={room}>{room}</strong>
                <button
                    onClick={copy}
                    title="Copy room link"
                    aria-label="Copy room link"
                >
                    <Link2 size={17} />
                </button>
                {status && (
                    <button
                        aria-live="polite"
                        className="link-message"
                        onClick={() => setStatus("")}
                    >
                        {status} ×
                    </button>
                )}
            </div>
            <Account name={name} />
        </>
    );
}
