import Link from "next/link";

import { Logo } from "@/components/brand/Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="h-8 w-auto text-ink" />
          <p className="mt-4 max-w-sm text-base text-ink-soft">Saberlo a tiempo.</p>
          <p className="mt-6 max-w-md text-base text-ink-soft">
            alztest es una herramienta de cribado. No es un diagnóstico y no reemplaza a tu médico: te ayuda a llegar
            a la consulta con algo concreto.
          </p>
        </div>

        <div>
          <p className="text-eyebrow text-ink-soft">Producto</p>
          <ul className="mt-4 space-y-3 text-base font-semibold">
            <li>
              <Link href="/prueba" className="hover:underline">
                Hacer la prueba
              </Link>
            </li>
            <li>
              <Link href="/#como-funciona" className="hover:underline">
                Cómo funciona
              </Link>
            </li>
            <li>
              <Link href="/#informe" className="hover:underline">
                Informe para tu médico
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-eyebrow text-ink-soft">Confianza</p>
          <ul className="mt-4 space-y-3 text-base font-semibold">
            <li>
              <Link href="/#privacidad" className="hover:underline">
                Tus datos
              </Link>
            </li>
            <li>
              <Link href="/#preguntas" className="hover:underline">
                Preguntas frecuentes
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="mx-auto w-full max-w-6xl border-t border-line px-5 py-6 text-sm text-ink-soft sm:px-8">
        Proyecto académico · SIS-322 Gerencia de las TICs · Universidad Católica Boliviana, sede Tarija
      </p>
    </footer>
  );
}
