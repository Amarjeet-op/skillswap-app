import type { Metadata } from "next";
import { Cormorant_Garamond, Playfair_Display, Great_Vibes, DM_Sans } from "next/font/google";
import "./globals.css";

const fontDisplay = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const fontSub = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-sub",
});

const fontLogo = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-logo",
});

const fontBody = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "SkillSwap - Neighborhood Skill-Exchange",
  description: "Exchange skills, not money with a community-driven time credit economy.",
};

import { Providers } from "@/components/shared/Providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontDisplay.variable} ${fontSub.variable} ${fontLogo.variable} ${fontBody.variable}`}>
      <body className="antialiased min-h-screen flex flex-col font-body bg-background text-foreground">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
