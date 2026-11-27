import Link from "next/link";

import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { ButtonLink } from "@/components/ui/Button";

const NAV_LINKS = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/#resultado", label: "El resultado" },
  { href: "/#informe", label: "Informe" },
  { href: "/#preguntas", label: "Preguntas" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/90 backdrop-blur-md">
      <nav className="mx-auto flex h-20 w-full max-w-6xl items-center gap-6 px-5 sm:px-8" aria-label="Principal">
        <Link href="/" aria-label="alztest, ir al inicio" className="shrink-0 text-ink">
          <Logo className="h-9 w-auto" />
        </Link>

        <ul className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-full px-4 py-2.5 text-base font-semibold text-ink-soft transition hover:bg-tint hover:text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {/* Visible también en celular: la acción principal siempre a mano. */}
          <ButtonLink href="/prueba">
            Hacer la prueba
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}
