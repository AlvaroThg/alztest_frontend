import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CogniScan",
  description: "Interfaz de diagnostico conectada al backend FastAPI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-surface text-on-surface">
        <header className="sticky top-0 z-30 border-b border-outline-variant/70 bg-surface-lowest/85 backdrop-blur-md">
          <nav className="mx-auto flex w-full max-w-[1280px] items-center px-6 py-3 lg:px-8">
            <Link href="/" className="flex items-center" aria-label="CogniScan — Inicio">
              <Image
                src="/logo.png"
                alt="CogniScan"
                width={40}
                height={40}
                className="h-10 w-auto"
                priority
              />
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
