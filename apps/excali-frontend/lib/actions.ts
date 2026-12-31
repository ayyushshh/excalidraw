"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { request, unavailable } from "./api";
import { destination, roomPath, validRoom } from "./rooms";

export async function authenticate(
    signup: boolean,
    next: string,
    _state: string,
    form: FormData
) {
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();
    if (!email || !password || (signup && !name))
        return "Complete all fields to continue.";
    const { status, result } = await request(
        signup ? "user/signup" : "user/signin",
        signup ? { name, email, password } : { email, password },
        false
    );
    if (status >= 500) return unavailable;
    if (status !== 200 || !result?.success || !result.jwtToken)
        return signup
            ? result?.message || "Could not create your account."
            : "Check your email and password and try again.";
    // Keep Express's one-hour session lifetime and keep the JWT out of client JS.
    (await cookies()).set("token", result.jwtToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 3600,
        secure: process.env.NODE_ENV === "production",
    });
    redirect(destination(next));
}

export async function logout() {
    await request("user/logout", {});
    (await cookies()).delete("token");
    redirect("/signin");
}

export async function openRoom(_state: string, form: FormData) {
    const slug = String(form.get("slug") ?? "").trim();
    if (!validRoom(slug)) return "Enter a room name without slashes.";
    const create = form.get("mode") === "create";
    const { status, result } = await request(
        create ? "room/create" : "room/join",
        { slug }
    );
    if (status === 401)
        redirect(
            "/signin?next=" +
                encodeURIComponent(create ? "/inside" : roomPath(slug))
        );
    if (status >= 500) return unavailable;
    if (status !== 200 || !result?.success || result.data?.slug !== slug)
        return result?.message || "Could not open the room.";
    revalidatePath("/inside");
    redirect(roomPath(slug));
}

// Only a mounted invitation records a visit. A prefetched link must remain read-only.
export async function joinFromLink(slug: string) {
    if (!validRoom(slug)) return false;
    const { status, result } = await request("room/join", { slug });
    if (status === 401)
        redirect("/signin?next=" + encodeURIComponent(roomPath(slug)));
    if (!result?.success || result.data?.slug !== slug) return false;
    revalidatePath("/inside");
    return true;
}
