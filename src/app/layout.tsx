import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AnimatedRobotCursor } from "@/components/animated-robot-cursor";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#171a22" },
    { media: "(prefers-color-scheme: light)", color: "#f7f8fb" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "Open Browser · Agent workspace",
    template: "%s · Open Browser",
  },
  description:
    "Espacio local avanzado para trabajar con OpenCode y automatizar Chromium con Playwright.",
  applicationName: "Open Browser",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full overflow-hidden bg-background text-foreground">
        <Toaster>
          <TooltipProvider>{children}</TooltipProvider>
        </Toaster>
        <AnimatedRobotCursor />
      </body>
    </html>
  );
}
