"use client";

import { useRef, useEffect, useState } from "react";
import { initDrawLogic, drawAllShapes, existingShapes } from "@/draw/page";

function Page() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [shapes, setShapes] = useState<string>("Pointer");

    useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const ctx = canvas.getContext("2d");

    if (ctx) {
        drawAllShapes(ctx, canvas, existingShapes);
    }
}, []);

    useEffect(() => {
        if (!canvasRef.current) return;

        if (shapes === "Rectangle" || shapes === "Circle" || shapes === "Line") {
            return initDrawLogic(canvasRef.current, shapes);
        }
    }, [shapes]);

    return (
        <div className="min-h-screen w-full bg-[#121212] relative">
            <div className="flex top-3 justify-center absolute z-10 gap-3">
                <button
                    onClick={() => setShapes("Rectangle")}
                    className="bg-purple-800 text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    Rectangle
                </button>

                <button
                    onClick={() => setShapes("Circle")}
                    className="bg-purple-800 text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    Circle
                </button>

                <button
                    onClick={() => setShapes("Line")}
                    className="bg-purple-800 text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    Line
                </button>
                <button
                    onClick={() => setShapes("Pointer")}
                    className="bg-purple-800 text-gray-50 px-4 py-2 rounded-md active:scale-95"
                >
                    Pointer
                </button>
            </div>

            <canvas
                ref={canvasRef}
                className="w-full h-full"
            />
        </div>
    );
}

export default Page;