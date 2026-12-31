"use client";
import { useActionState, useState } from "react";
import { Plus, DoorOpen } from "lucide-react";
import { openRoom } from "@/lib/actions";
import Submit from "../shared/Submit";
function RoomForm({ create }: { create: boolean }) {
    const [error, action, pending] = useActionState(openRoom, "");
    return (
        <form action={action} className="fields">
            <input
                type="hidden"
                name="mode"
                value={create ? "create" : "join"}
            />
            <label>
                Room name
                <input
                    name="slug"
                    autoFocus
                    required
                    readOnly={pending}
                    placeholder="Design workshop"
                    autoComplete="off"
                />
            </label>
            <p>
                {create
                    ? "Choose a unique name for your new drawing room."
                    : "Enter the exact room name, including spaces and capitalization."}
            </p>
            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}
            <Submit
                label={create ? "Create room" : "Join room"}
                busy={create ? "Creating room" : "Checking room"}
            />
        </form>
    );
}
export default function Rooms() {
    const [create, setCreate] = useState(true);
    return (
        <div className="room-box">
            <div className="room-tabs">
                <button aria-pressed={create} onClick={() => setCreate(true)}>
                    <Plus size={17} />
                    Create room
                </button>
                <button aria-pressed={!create} onClick={() => setCreate(false)}>
                    <DoorOpen size={17} />
                    Join room
                </button>
            </div>
            <RoomForm key={String(create)} create={create} />
        </div>
    );
}
