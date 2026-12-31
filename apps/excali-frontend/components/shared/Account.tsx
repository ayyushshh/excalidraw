"use client";
import { useRef } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { logout } from "@/lib/actions";
export default function Account({ name }: { name: string }) {
    const ref = useRef<HTMLDetailsElement>(null);
    return (
        <details
            ref={ref}
            className="user-menu"
            onKeyDown={(e) => {
                if (e.key === "Escape" && ref.current) ref.current.open = false;
            }}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                    e.currentTarget.open = false;
            }}
        >
            <summary className="account" aria-label="Account menu">
                <span>{name[0]?.toUpperCase()}</span>
                <ChevronDown size={15} />
            </summary>
            <div>
                <strong>{name}</strong>
                <form action={logout}>
                    <button>
                        <LogOut size={16} />
                        Sign out
                    </button>
                </form>
            </div>
        </details>
    );
}
