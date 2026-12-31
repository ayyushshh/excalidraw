// The face, free arm and feet animate independently. The silhouette is shared with auth.
export default function Artist() {
    return (
        <svg
            viewBox="0 0 180 166"
            fill="none"
            stroke="#171717"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <ellipse
                cx="88"
                cy="151"
                rx="58"
                ry="6"
                fill="#969491"
                opacity=".18"
                stroke="none"
            />
            <g className="feet">
                <path d="M70 111q5 15 1 30m25-32q-3 14 8 30" />
                <path
                    fill="#141414"
                    d="M72 136q-7-2-16 7c-6 8 5 7 17 4zM101 137q2-4 12 1c13 5 12 11-6 9z"
                />
            </g>
            <path
                fill="#fff"
                d="M59 78Q43 95 49 118q27 12 57-1c6-25-7-40-17-45z"
            />
            <path
                d="M53 103q29 8 52-1M50 112q28 9 56-1"
                stroke="#0075de"
                strokeWidth="5"
            />
            <g className="wave">
                <path d="M55 87Q33 100 22 76" />
                <path
                    fill="#fff"
                    d="M25 78c-8 5-19-10-15-13q2-2 7 2c-4-11 0-14 4-5c2-11 8-11 7 4q7-8 7-2c0 4-3 10-10 14z"
                />
            </g>
            <g className="head">
                <path
                    fill="white"
                    d="M42 50Q46 20 79 22C123 19 136 70 107 84Q91 94 57 85Q37 78 42 50Z"
                />
                <path
                    fill="#131313"
                    d="M42 56Q24 47 41 36C36 19 55 13 65 18Q73 7 89 16Q104 10 112 26Q133 31 119 48Q109 55 96 39Q87 55 71 44Q64 57 53 51L48 64Z"
                />
                <path d="M73 18Q63 3 53 8M77 18Q72 5 86 4" />
                <path fill="white" d="M49 59C30 47 28 78 49 74" />
                <g className="blink">
                    <g className="pupils" fill="#111" stroke="none">
                        <ellipse cx="72" cy="61" rx="3.1" ry="5" />
                        <ellipse cx="98" cy="60" rx="3.1" ry="5" />
                    </g>
                </g>
                <path d="M80 72q7 8 14-1" />
                <path
                    stroke="#ffb110"
                    strokeWidth="4"
                    d="M58 69l6 1m42-2 6-1"
                />
            </g>
            <g transform="rotate(24 132 89)">
                <path fill="#ffb110" d="M121 31h21v101h-21z" />
                <path fill="#fff" d="M121 132l11 24 10-24-6 3-5-4-5 4z" />
                <path fill="#111" d="m129 148 3 8 3-8z" />
                <path d="M128 51v78" strokeWidth="2" />
                <rect
                    x="121"
                    y="27"
                    width="21"
                    height="17"
                    rx="4"
                    fill="#ff9589"
                />
                <path fill="white" d="M121 41h21v10h-21z" />
            </g>
            <path d="M102 88q8 14 26 4" />
            <path
                fill="#fff"
                d="M125 97q-8-4-4-12q3-4 8 0q10-4 12 3q1 9-10 12z"
            />
        </svg>
    );
}
