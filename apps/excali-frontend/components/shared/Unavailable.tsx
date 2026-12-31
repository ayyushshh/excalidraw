import Brand from "./Brand";
import Link from "next/link";
import { logout } from "@/lib/actions";
export default function Unavailable({
    missing = false,
}: {
    missing?: boolean;
}) {
    return (
        <main className="notice">
            <Brand />
            <h1>
                {missing ? "Room not found" : "We couldn’t reach the server"}
            </h1>
            <p>
                {missing
                    ? "Check the room name, or create it from your dashboard."
                    : "Please refresh the page to try again."}
            </p>
            <Link className="btn primary" href="/inside">
                Dashboard
            </Link>
            <form action={logout}>
                <button className="text-link">Sign out</button>
            </form>
        </main>
    );
}
