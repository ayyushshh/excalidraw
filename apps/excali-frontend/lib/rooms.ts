// Only accept a single room slug, never a redirect to a different site.
export function roomPath(slug: string) {
    return "/canvas/" + encodeURIComponent(slug);
}

export function validRoom(name: string) {
    return (
        name.length > 0 && name !== "." && name !== ".." && !/[\\/]/.test(name)
    );
}

export function roomName(segment: string) {
    try {
        return decodeURIComponent(segment);
    } catch {
        return "";
    }
}

export function destination(value: unknown) {
    if (typeof value !== "string" || !value.startsWith("/canvas/"))
        return "/inside";
    const slug = roomName(value.slice(8));
    return validRoom(slug) ? roomPath(slug) : "/inside";
}

export type DashboardRoom = {
    id: number;
    slug: string;
    role: "created" | "joined";
    addedAt: string;
};
