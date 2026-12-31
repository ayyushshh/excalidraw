import { session } from "@/lib/api";
export async function GET() {
    const user = await session();
    return new Response(null, {
        status: !user ? 401 : user === "unavailable" ? 503 : 204,
        headers: { "Cache-Control": "no-store" },
    });
}
