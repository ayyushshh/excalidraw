import Link from "next/link";
import {
    MessagesSquare,
    MonitorUp,
    MousePointer2,
    Video,
    Infinity as Infinite,
    Pencil,
    DoorOpen,
    UserPlus,
} from "lucide-react";
import Brand from "@/components/shared/Brand";
import Navbar from "@/components/marketing/Navbar";
import Hero, { Actions } from "@/components/marketing/Hero";
import Preview from "@/components/marketing/Preview";
import { Spark } from "@/components/marketing/Sketch";

const upcoming = [
    [
        MousePointer2,
        "Real-time collaboration",
        "Follow each other’s cursors and sketch on the same board.",
    ],
    [MessagesSquare, "Room chat", "Keep the conversation beside the work."],
    [
        Video,
        "Audio and video calls",
        "Talk through a tricky idea face to face.",
    ],
    [
        MonitorUp,
        "Screen sharing",
        "Walk the team through a prototype or presentation.",
    ],
] as const;
const steps = [
    [
        UserPlus,
        "Create an account",
        "Sign up with your name, email and password.",
    ],
    [
        DoorOpen,
        "Find your room",
        "Create a room or enter an existing room’s name.",
    ],
    [
        Pencil,
        "Start drawing",
        "Map out an idea. Your board saves in this browser.",
    ],
] as const;
export default function Home() {
    return (
        <>
            <Navbar />
            <main className="marketing">
                <Hero />
                <Preview />
                <section id="features" className="section features">
                    <div>
                        <span className="kicker">Drawing tools</span>
                        <h2>
                            Room to think
                            <br />
                            in every direction.
                        </h2>
                    </div>
                    <div>
                        <h3>
                            <Infinite /> Infinite canvas
                        </h3>
                        <p>
                            Zoom out for the whole plan. Pan over to an empty
                            corner when a new idea takes shape.
                        </p>
                        <h3>
                            <Pencil /> Sketch your way
                        </h3>
                        <p>
                            Draw by hand, bend arrows, add images and turn rough
                            notes into a diagram. Select a group to edit it all
                            at once.
                        </p>
                    </div>
                </section>
                <section id="how" className="section">
                    <h2>How it works</h2>
                    <ol className="steps">
                        {steps.map(([Icon, title, copy], i) => (
                            <li key={title}>
                                <span>
                                    <Icon size={31} strokeWidth={1.6} />
                                </span>
                                <h3>
                                    {i + 1}. {title}
                                </h3>
                                <p>{copy}</p>
                            </li>
                        ))}
                    </ol>
                </section>
                <section id="collaboration" className="section future">
                    <div>
                        <span className="kicker">Coming soon</span>
                        <h2>
                            Bring the team
                            <br />
                            to the board.
                        </h2>
                        <p>
                            Today, rooms keep your sketches organized on this
                            device. Here’s what’s planned for working together.
                        </p>
                    </div>
                    <div>
                        {upcoming.map(([Icon, title, copy]) => (
                            <article key={title}>
                                <Icon />
                                <div>
                                    <h3>{title}</h3>
                                    <p>{copy}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
                <section className="cta">
                    <Spark />
                    <h2>Great ideas start with a sketch.</h2>
                    <Actions />
                </section>
            </main>
            <footer>
                <div>
                    <Brand />
                    <p>A whiteboard for ideas in progress.</p>
                </div>
                <a href="#features">Features</a>
                <a href="#how">How it works</a>
                <a href="https://github.com/ayyushshh/excalidraw">GitHub</a>
                <Link href="/signin">Sign in</Link>
            </footer>
        </>
    );
}
