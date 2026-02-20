import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

// configuração de viewport para performance e responsividade
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#030712" }, // bg-gray-950
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Pinguin - API RESTful",
  description: "API RESTful desenvolvida em Next.js 16+, Typescript e Tailwindcss v4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br" suppressHydrationWarning className={instrumentSans.variable}>
      <body
        className="antialiased bg-white dark:bg-gray-950 transition-colors duration-300 font-sans"
        suppressHydrationWarning
      >
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}