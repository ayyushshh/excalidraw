import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Mascot from "./Mascot";
import { Plane, Spark } from "./Sketch";
export function Actions() {
    return (
        <div className="actions">
            <Link className="btn primary" href="/signup">
                Sign up <ArrowRight size={19} />
            </Link>
            <Link className="btn secondary" href="/signin">
                Sign in
            </Link>
        </div>
    );
}
export default function Hero() {
    return (
        <section className="hero">
            <Plane />
            <span className="hero-star">
                <Spark />
            </span>
            <div className="headline">
                <h1>
                    Think together.
                    <br />
                    Draw{" "}
                    <span>
                        anything.
                        <svg
                            viewBox="0 0 360 24"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M4 19Q141 -4 353 12Q307 8 255 18"
                                fill="none"
                                stroke="#0985ef"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </span>
                </h1>
                <p>
                    A whiteboard for sketching ideas, mapping out plans,
                    <br className="wide" /> and making sense of the messy parts.
                </p>
                <Actions />
            </div>
            <Mascot />
        </section>
    );
}
