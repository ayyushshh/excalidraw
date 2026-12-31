import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/draw/components/ThemeToggle";
import "./globals.css";
const inter = localFont({
    src: "../public/fonts/inter/Inter.ttf",
    variable: "--font-inter",
    weight: "100 900",
    display: "swap",
});
export const metadata: Metadata = {
    title: "Inklet — A whiteboard for your ideas",
    description:
        "Sketch ideas, map a plan and pick up where you left off in your own drawing rooms.",
    icons: { icon: "/inklet.svg" },
};
const boot = `(()=>{let t;try{t=localStorage.getItem('canvas-theme')}catch{}document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'})()`;
export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" suppressHydrationWarning className={inter.variable}>
            <head>
                <script dangerouslySetInnerHTML={{ __html: boot }} />
            </head>
            <body>
                <ThemeProvider>{children}</ThemeProvider>
            </body>
        </html>
    );
}
