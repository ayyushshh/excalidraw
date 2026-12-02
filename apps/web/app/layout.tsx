import type { Metadata } from "next";
import { Roboto_Mono } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/toast"

// Configure Roboto Mono font
const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  display: "swap",
  // Optional: define a CSS variable if using Tailwind CSS
  variable: "--font-roboto-mono",
});

export const metadata: Metadata = {
  title: "Excalidraw Web",
  description: "Excalidraw application",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${robotoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </body>
    </html>
  );
}
