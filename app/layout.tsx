import type { Metadata } from "next";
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
          <nav className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-6 px-6 py-3 lg:px-8">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-on-primary">
                <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a4 4 0 0 0-4 4 4 4 0 0 0-2 7.5A3.5 3.5 0 0 0 9 20a3 3 0 0 0 3-1" />
                  <path d="M12 2a4 4 0 0 1 4 4 4 4 0 0 1 2 7.5A3.5 3.5 0 0 1 15 20a3 3 0 0 1-3-1" />
                  <path d="M12 6v13" />
                </svg>
              </span>
              <span className="text-lg font-semibold tracking-tight text-on-surface">
                CogniScan
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <Link
                href="/"
                className="rounded-md px-3 py-2 text-base font-medium text-on-surface-variant transition hover:bg-surface-container hover:text-primary"
              >
                Inicio
              </Link>
              <Link
                href="/admin"
                className="rounded-md px-3 py-2 text-base font-medium text-on-surface-variant transition hover:bg-surface-container hover:text-primary"
              >
                Admin
              </Link>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
