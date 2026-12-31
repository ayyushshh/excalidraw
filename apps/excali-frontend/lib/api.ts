import "server-only";
import type { DashboardRoom } from "./rooms";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

type Result = {
    success: boolean;
    message?: string;
    jwtToken?: string;
    data?: {
        name?: string;
        id?: string;
        slug?: string;
        needsJoin?: boolean;
        rooms?: DashboardRoom[];
    };
};
export const unavailable =
    "The account service is unavailable. Please try again shortly.";

// Only the Next server talks to Express. Forward the existing credential, never the full cookie jar.
export async function request(
    path: string,
    body?: Record<string, string>,
    authenticated = true
) {
    const token = authenticated
        ? (await cookies()).get("token")?.value
        : undefined;
    if (authenticated && !token) return { status: 401, result: null };
    try {
        const response = await fetch(
            (process.env.HTTP_BACKEND_URL || "http://localhost:8000") +
                "/api/v1/" +
                path,
            {
                method: body ? "POST" : "GET",
                cache: "no-store",
                redirect: "error",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: "Bearer " + token } : {}),
                },
                body: body ? JSON.stringify(body) : undefined,
                signal: AbortSignal.timeout(10000),
            }
        );
        const result: Result = await response.json();
        return { status: response.status, result };
    } catch {
        return { status: 503, result: null };
    }
}

export async function session() {
    const { status, result } = await request("user/session");
    if (status === 401) return null;
    if (status !== 200 || !result?.success || !result.data?.id)
        return "unavailable";
    return { id: result.data.id, name: result.data.name || "Artist" };
}

export async function requireUser(next: string) {
    const user = await session();
    if (!user) redirect("/signin?next=" + encodeURIComponent(next));
    return user;
}
