import { Mark } from "./Brand";
export default function AppLoader({
    inline = false,
    label = "Opening Inklet",
}: {
    inline?: boolean;
    label?: string;
}) {
    return (
        <span role="status" className={inline ? "busy" : "loading-screen"}>
            {!inline && <Mark />}
            <span>{label}</span>
            <i />
        </span>
    );
}
