import type { Metadata } from "next";
import { Oswald, Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { GlobalSongPlayer } from "@/components/GlobalSongPlayer";

const display = Oswald({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const sans = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "NSAwards '27 — The Official Pop & Stan Awards",
  description:
    "The Culture. The Chaos. The Crown. Nominate and vote for your favorite creators, fanbases, songs, and music videos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} antialiased`}
    >
      <body className="bg-gradient-to-b from-[#1A080D] via-[#120609] to-[#080204] text-white font-sans overflow-x-hidden min-h-screen">
        {children}
        <GlobalSongPlayer />
      </body>
    </html>
  );
}
