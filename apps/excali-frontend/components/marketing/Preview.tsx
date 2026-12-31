import {
    ArrowUpRight,
    Circle,
    Diamond,
    Eraser,
    Hand,
    Image as Picture,
    Menu,
    Minus,
    MousePointer2,
    MoveRight,
    Pencil,
    Square,
    Type,
    Undo2,
    Redo2,
    Plus,
} from "lucide-react";

function Plan() {
    return (
        <svg
            viewBox="0 0 1000 462"
            className="plan"
            stroke="#222"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <defs>
                <marker
                    id="tip"
                    viewBox="0 0 10 10"
                    markerWidth="6"
                    markerHeight="6"
                    refX="8"
                    refY="5"
                    orient="auto-start-reverse"
                >
                    <path
                        d="M1 1 9 5 1 9"
                        fill="none"
                        stroke="#222"
                        strokeWidth="1.8"
                    />
                </marker>
            </defs>
            <g markerEnd="url(#tip)">
                <path d="M329 174Q367 169 403 202" />
                <path d="M633 192Q671 133 739 143" />
                <path d="M616 267Q651 330 713 325" />
                <path d="M418 276Q384 338 325 332" />
            </g>
            <g transform="rotate(-6 260 150)">
                <path
                    fill="#ffe391"
                    stroke="none"
                    d="M197 108 321 107 320 223 194 222Z"
                />
                <path
                    d="M233 116l7-17 54 1-5 17z"
                    stroke="none"
                    fill="#d5cbb8"
                    opacity=".73"
                />
                <text x="256" y="158" fontSize="27">
                    Big
                </text>
                <text x="256" y="189" fontSize="30">
                    ideas!
                </text>
                <path d="m194 92-10-12m23 8-3-14m-19 27-15-6" />
            </g>
            <g transform="rotate(-2 515 225)">
                <path
                    d="M431 181Q410 138 465 143Q487 112 533 144Q589 113 603 166Q675 170 634 232Q650 276 597 278Q582 318 523 292Q468 325 446 281Q385 288 401 242Q364 201 431 181Z"
                    fill="#cbe7ff"
                />
                <text x="519" y="221" fontSize="47">
                    Project
                </text>
                <text x="519" y="263" fontSize="47">
                    launch
                </text>
                <path d="M490 273q52-7 86 1" stroke="#0075de" strokeWidth="3" />
            </g>
            <g transform="rotate(7 529 100)">
                <path fill="#fff" d="M491 110Q508 66 557 64Q556 105 516 128Z" />
                <path fill="#ff7764" d="M531 69Q545 79 552 90L557 64Z" />
                <circle cx="526" cy="94" r="8" fill="#84caff" />
                <path
                    d="M502 91Q482 81 474 102l19 5m40 12q0 18-25 22l7-16"
                    fill="#ff7764"
                />
                <path fill="#ffb110" d="M488 116q-16 6-19 22l27-12z" />
            </g>
            <path d="M453 89l-14-8m21-4-8-15m125 41 15-6m-12 22 16 3" />
            <g transform="rotate(3 819 145)">
                <path
                    d="M759 108q79-5 146 1l1 68q-70-2-148 0Z"
                    fill="#eadbfa"
                />
                <text x="832" y="153" fontSize="32">
                    Prototype
                </text>
            </g>
            <g transform="rotate(-3 794 320)">
                <path fill="#cbf1cd" d="M737 288q66 3 136 1l2 71-139-2Z" />
                <text x="806" y="335" fontSize="31">
                    Feedback
                </text>
            </g>
            <path d="M196 320q48-53 111-14l-7 66-108-1Z" fill="#fff" />
            <path
                d="M193 322h111m-95-13h3m11-4h2m-20 50 27-21 23 10 35-15"
                stroke="#0075de"
            />
            <text x="245" y="404" fontSize="28">
                Research
            </text>
            <path
                d="M903 214q49 26 4 71m4-15-5 16 18-7"
                strokeDasharray="5 6"
            />
        </svg>
    );
}
function Cursor({
    name,
    color,
    position,
}: {
    name: string;
    color: string;
    position: string;
}) {
    return (
        <span className={"peer " + position} style={{ color }}>
            <MousePointer2
                size={26}
                fill="currentColor"
                stroke="white"
                strokeWidth={1.6}
            />
            <b style={{ background: color }}>{name}</b>
        </span>
    );
}
export default function Preview() {
    return (
        <figure
            className="preview"
            aria-label="Illustration of a launch planning board with upcoming team cursors and messages"
        >
            <div className="preview-board" aria-hidden="true">
                <div className="board-name chip">
                    <Menu size={15} />
                    Launch brainstorm
                </div>
                <div className="fake-tools chip">
                    {[
                        MousePointer2,
                        Hand,
                        Square,
                        Circle,
                        Diamond,
                        MoveRight,
                        Minus,
                        Pencil,
                        Type,
                        Picture,
                        Eraser,
                    ].map((Icon, i) => (
                        <span key={i}>
                            <Icon size={16} strokeWidth={1.8} />
                        </span>
                    ))}
                </div>
                <div className="preview-tag">Concept preview</div>
                <Plan />
                <div className="swatch chip">
                    <b>Stroke</b>
                    <div>
                        {[
                            "#222",
                            "#f64932",
                            "#1aae39",
                            "#0075de",
                            "#ffb110",
                        ].map((color) => (
                            <i key={color} style={{ background: color }} />
                        ))}
                    </div>
                    <b>Background</b>
                    <div>
                        {[
                            "#fff",
                            "#fcc8bf",
                            "#c2efcd",
                            "#cbe7ff",
                            "#ffe391",
                        ].map((color) => (
                            <i key={color} style={{ background: color }} />
                        ))}
                    </div>
                    <b>Stroke width</b>
                    <div>
                        {[1, 2, 4].map((n) => (
                            <span key={n}>
                                <Minus size={18} strokeWidth={n} />
                            </span>
                        ))}
                    </div>
                </div>
                <Cursor name="Mia" position="mia" color="#e0442d" />
                <Cursor name="Sam" position="sam" color="#0075de" />
                <div className="chip preview-comment">
                    <strong>J</strong>
                    <div>
                        <b>Jo</b>
                        <p>Let’s test the first sketch!</p>
                    </div>
                    <ArrowUpRight size={15} />
                </div>
                <div className="chip fake-zoom">
                    <Minus size={14} />
                    100%
                    <Plus size={14} />
                    <Undo2 size={14} />
                    <Redo2 size={14} />
                </div>
            </div>
            <figcaption>
                Illustrative preview · Shared cursors and chat are coming soon.
            </figcaption>
        </figure>
    );
}
