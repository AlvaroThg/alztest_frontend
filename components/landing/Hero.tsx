import { ArrowRight, Clock, House, ShieldCheck } from "lucide-react";

import { ResultPreview } from "@/components/landing/ResultPreview";
import { ButtonLink } from "@/components/ui/Button";

const PROMISES = [
  { icon: Clock, text: "90 segundos" },
  { icon: House, text: "Desde tu casa, sin cita" },
  { icon: ShieldCheck, text: "No guardamos tu voz" },
];

export function Hero() {
  return (
    <section className="on-brand relative overflow-hidden bg-brand text-on-brand">
      {/* Anillos decorativos: evocan ondas de voz sin agregar colores. */}
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[44rem] rounded-full border border-brand-line" />
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-[32rem] rounded-full border border-brand-line" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pb-28 lg:pt-20">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-line px-4 py-1.5 text-sm font-bold">
            Prueba de lenguaje · Gratis
          </p>
          <h1 className="mt-6 text-hero">Saberlo a tiempo.</h1>
          <p className="mt-6 max-w-xl text-lead text-on-brand-soft">
            Describí una imagen con tu voz durante 90 segundos. Analizamos cómo usás el lenguaje y te mostramos al
            instante un semáforo claro sobre tu memoria.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/prueba" variant="inverted" size="lg">
              Hacer la prueba gratis
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
            <ButtonLink
              href="/#como-funciona"
              size="lg"
              variant="ghost"
              className="text-on-brand hover:bg-brand-raised"
            >
              Cómo funciona
            </ButtonLink>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-base font-semibold">
            {PROMISES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="size-5 text-on-brand-soft" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <ResultPreview />
      </div>
    </section>
  );
}
