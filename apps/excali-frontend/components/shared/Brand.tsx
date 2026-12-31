import Link from "next/link";
export function Mark() {
    return (
        <svg
            width="36"
            height="36"
            viewBox="0 0 40 40"
            aria-hidden="true"
            fill="none"
        >
            <path
                d="M5 28C7 18 20 2 24 5C30 10 5 36 12 35C16 36 30 11 34 15C38 20 19 32 26 33"
                stroke="currentColor"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="34" cy="31" r="4" fill="var(--accent)" />
        </svg>
    );
}
export default function Brand() {
    return (
        <Link className="brand" href="/">
            <Mark />
            Inklet
        </Link>
    );
}
