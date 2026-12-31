"use client";

import { useEffect, useState } from "react";
import { joinFromLink } from "@/lib/actions";

export default function JoinFromLink({ slug }: { slug: string }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let active = true;
        joinFromLink(slug).then(
            (saved) => {
                if (active) setFailed(!saved);
            },
            () => {
                if (active) setFailed(true);
            }
        );
        return () => {
            active = false;
        };
    }, [slug]);

    return failed ? (
        <p className="join-warning" role="alert">
            This room couldn’t be added to your dashboard. Reload to retry.
        </p>
    ) : null;
}
