"use client";
import { useFormStatus } from "react-dom";
import AppLoader from "./AppLoader";
import { ArrowRight } from "lucide-react";
export default function Submit({
    label,
    busy,
}: {
    label: string;
    busy: string;
}) {
    const { pending } = useFormStatus();
    return (
        <button className="btn primary" disabled={pending}>
            {pending ? (
                <AppLoader inline label={busy} />
            ) : (
                <>
                    {label}
                    <ArrowRight size={17} />
                </>
            )}
        </button>
    );
}
