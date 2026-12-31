import Link from "next/link";
import { redirect } from "next/navigation";
import { session, unavailable } from "@/lib/api";
import { destination } from "@/lib/rooms";
import Brand from "../shared/Brand";
import Artist from "../marketing/Artist";
import { Plane, Spark } from "../marketing/Sketch";
import ThemeToggle from "@/draw/components/ThemeToggle";
import AuthForm from "./AuthForm";
export default async function AuthPage({
    signup,
    next,
}: {
    signup: boolean;
    next: unknown;
}) {
    const target = destination(next);
    const user = await session();
    if (user && user !== "unavailable") redirect(target);
    return (
        <main className="auth-shell">
            <div className="auth-side">
                <div className="auth-nav">
                    <Brand />
                    <ThemeToggle />
                </div>
                <section>
                    <h1>{signup ? "Create your account" : "Welcome back"}</h1>
                    <p>
                        {signup
                            ? "Start your first whiteboard."
                            : "Sign in to open your rooms."}
                    </p>
                    {user === "unavailable" && (
                        <p role="alert">{unavailable}</p>
                    )}
                    <AuthForm signup={signup} next={target} />
                    <p className="alternate">
                        {signup ? "Already have an account?" : "New to Inklet?"}{" "}
                        <Link
                            className="text-link"
                            href={
                                (signup ? "/signin" : "/signup") +
                                (target === "/inside"
                                    ? ""
                                    : "?next=" + encodeURIComponent(target))
                            }
                        >
                            {signup ? "Sign in" : "Sign up"}
                        </Link>
                    </p>
                </section>
                <Link className="back" href="/">
                    ← Back to home
                </Link>
            </div>
            <aside className="auth-art">
                <Plane />
                <div>
                    <Spark />
                    <Artist />
                    <h2>
                        Every idea starts
                        <br />
                        with a line.
                    </h2>
                </div>
            </aside>
        </main>
    );
}
