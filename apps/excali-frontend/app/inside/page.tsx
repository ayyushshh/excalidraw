import { Suspense } from "react";
import RoomList from "@/components/dashboard/RoomList";
import AppLoader from "@/components/shared/AppLoader";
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
                <header className="dashboard-heading">
                    <Spark />
                    <h1>Hello, {user.name}.</h1>
                    <p>Start a new board or pick up where you left off.</p>
                </header>
                <div className="dashboard-columns">
                    <section aria-label="Create or join a room">
                        <Rooms />
                        <p className="local-note">
                            Room names follow your account. Drawings are saved
                            in this browser.
                        </p>
                    </section>
                    <section className="my-rooms" aria-labelledby="rooms-title">
                        <h2 id="rooms-title">Your rooms</h2>
                        <Suspense
                            fallback={
                                <AppLoader inline label="Loading rooms" />
                            }
                        >
                            <RoomList />
                        </Suspense>
                    </section>
                </div>
            </main>
        </>
    );
}
