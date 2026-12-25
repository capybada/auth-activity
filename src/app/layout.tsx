import type { Metadata } from "next";
import "@fontsource-variable/quicksand";
import ThemeProvider from "@/components/theme-provider";
import { Geist, Quicksand } from 'next/font/google';
import "./globals.css";

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
});

const quicksand = Quicksand({
  subsets: ['latin'],
  variable: '--font-quicksand',
});

export const metadata: Metadata = {
  title: "Auth Activity - Account Portal",
  description: "Minimalist authentication portal built with Next.js App Router, Prisma 8.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${quicksand.variable}`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
