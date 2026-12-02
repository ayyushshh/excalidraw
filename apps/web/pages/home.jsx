"use client";

import { useRouter } from "next/navigation";
import { Button } from "../components/ui/button";

export default function HomePage() {
  const router = useRouter();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black text-white">
      {/* Subtle background grid */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Content */}
      <div className="relative flex w-full max-w-2xl flex-col items-center px-6 text-center">
        <div className="mb-6 flex h-10 items-center rounded-full border border-zinc-800 bg-zinc-950 px-4 text-sm text-zinc-400">
          ✦ Your ideas, beautifully drawn
        </div>

        <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">
          Create without
          <span className="text-zinc-500"> limits.</span>
        </h1>

        <p className="mt-5 max-w-lg text-base leading-7 text-zinc-400">
          A simple space to sketch, think, and bring your ideas to life.
          Start drawing and turn your thoughts into something real.
        </p>

        <div className="mt-9 flex items-center gap-3">
          <Button
            size="lg"
            onClick={() => router.push("/signin")}
            className="px-6"
          >
            Sign In
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={() => router.push("/signup")}
            className="border-zinc-700 bg-black px-6 text-white hover:bg-zinc-900"
          >
            Sign Up
          </Button>
        </div>

        <p className="mt-6 text-xs text-zinc-600">
          Just move fast and don&apos;t break things.
        </p>
      </div>
    </main>
  );
}