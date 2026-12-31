import { requireUser } from "@/lib/api";
import Brand from "@/components/shared/Brand";
import Account from "@/components/shared/Account";
import Unavailable from "@/components/shared/Unavailable";
import SessionWatch from "@/components/shared/SessionWatch";
import Rooms from "@/components/dashboard/Rooms";
import ThemeToggle from "@/draw/components/ThemeToggle";
import { Spark } from "@/components/marketing/Sketch";
export default async function Inside() {
    const user = await requireUser("/inside");
    if (user === "unavailable") return <Unavailable />;
    return (
        <>
            <SessionWatch />
            <header className="nav-wrap">
                <div className="topbar">
                    <Brand />
                    <div className="nav-buttons">
                        <ThemeToggle />
                        <Account name={user.name} />
                    </div>
                </div>
            </header>
            <main className="dashboard">
                <Spark />
                <h1>Hello, {user.name}.</h1>
                <p>What would you like to draw today?</p>
                <Rooms />
                <p className="local-note">
                    Drawings save in this browser. Room names can be shared, but
                    live drawing sync is coming soon.
                </p>
            </main>
        </>
    );
}
