import { redirect } from "next/navigation";
import { destination } from "@/lib/rooms";
export default async function Invitation({
    params,
}: PageProps<"/room/[slug]">) {
    redirect(destination("/canvas/" + (await params).slug));
}
