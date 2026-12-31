export function Plane() {
    return (
        <svg
            viewBox="0 0 230 200"
            className="plane"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M4 184C49 211 101 153 62 142C18 129 51 217 133 95"
                strokeWidth="2.4"
                strokeDasharray="6 8"
            />
            <g strokeWidth="3.6">
                <path
                    fill="var(--paper)"
                    d="M70 62 210 12 164 117 129 83 108 104 108 77Z"
                />
                <path fill="#8bc6ff" d="M108 77 210 12 125 85 108 104Z" />
                <path d="M108 77 207 14 125 84 108 104M125 84 164 117M113 78 110 99" />
                <path
                    d="m77 87-16 9m32 0-22 18m39 2-8 11"
                    stroke="var(--accent)"
                />
            </g>
        </svg>
    );
}
export function Spark() {
    return (
        <svg
            width="56"
            height="52"
            viewBox="0 0 56 52"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path
                d="M22 4Q21 24 3 28Q23 28 24 47Q26 29 42 24Q23 24 22 4Z"
                fill="#ffb110"
            />
            <path d="M44 1v14m-7-7h15" />
        </svg>
    );
}
