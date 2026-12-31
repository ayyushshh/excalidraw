"use client";
import { useEffect } from "react";

// Check long-lived tabs and pages restored by browser navigation.
export default function SessionWatch() {
    useEffect(() => {
        const controller = new AbortController();
        async function check() {
            if (document.hidden) return;
            try {
                const response = await fetch("/api/session", {
                    cache: "no-store",
                    signal: controller.signal,
                });
                if (response.status === 401)
                    location.replace(
                        "/signin?next=" + encodeURIComponent(location.pathname)
                    );
            } catch {
                /* A network interruption should not discard a local drawing. */
            }
        }
        const timer = setInterval(check, 60000);
        window.addEventListener("focus", check);
        window.addEventListener("pageshow", check);
        return () => {
            controller.abort();
            clearInterval(timer);
            window.removeEventListener("focus", check);
            window.removeEventListener("pageshow", check);
        };
    }, []);
    return null;
}
