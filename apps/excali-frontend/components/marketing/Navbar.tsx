"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Brand from "../shared/Brand";
import ThemeToggle from "@/draw/components/ThemeToggle";
export default function Navbar() {
    const [open, setOpen] = useState(false);
    return (
        <header className="nav-wrap">
            <div
                className="topbar"
                onKeyDown={(e) => {
                    if (e.key === "Escape") setOpen(false);
                }}
            >
                <Brand />
                <nav
                    id="menu"
                    data-open={open}
                    onClick={() => setOpen(false)}
                    aria-label="Main"
                >
                    <a href="#features">Features</a>
                    <a href="#how">How it works</a>
                    <a href="#collaboration">Collaboration</a>
                    <Link href="/signin">Sign in</Link>
                </nav>
                <div className="nav-buttons">
                    <ThemeToggle />
                    <Link href="/signin" className="btn">
                        Sign in
                    </Link>
                    <Link href="/signup" className="btn primary">
                        Sign up
                    </Link>
                    <button
                        className="icon-btn hamburger"
                        aria-controls="menu"
                        aria-label="Toggle navigation"
                        aria-expanded={open}
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X /> : <Menu />}
                    </button>
                </div>
            </div>
        </header>
    );
}
