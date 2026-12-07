import { ArrowRight, Check, FileText } from "lucide-react";

import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { REPORT_CONTENTS, REPORT_PRICE } from "@/lib/report";

export function ReportOffer() {
  return (
    <div className="bg-tint">
      <Section id="informe">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-eyebrow text-ink-soft">Informe para tu médico</p>
            <h2 className="mt-3 text-display text-balance">Llega a la consulta con algo concreto.</h2>
            <p className="mt-5 text-lead text-ink-soft">
              El semáforo es gratis. Si quieres ir un paso más allá, el informe ordena lo que encontramos para que tu
              médico lo pueda leer en minutos.
            </p>
            <ButtonLink href="/prueba" size="lg" className="mt-9">
              Empezar por la prueba gratis
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
          </div>

          <div className="rounded-xl bg-paper p-8 shadow-[var(--shadow-card)] md:p-10">
            <div className="flex items-start justify-between gap-6">
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-ink text-paper">
                  <FileText className="size-6" aria-hidden />
                </span>
                <p className="text-title">Informe detallado</p>
              </div>
              <p className="text-right">
                <span className="block text-display leading-none">{REPORT_PRICE}</span>
                <span className="text-base text-ink-soft">pago único</span>
              </p>
            </div>
            <ul className="mt-8 space-y-4">
              {REPORT_CONTENTS.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-1 size-5 shrink-0" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 border-t border-line pt-6 text-base text-ink-soft">
              Lo pides después de ver tu semáforo, solo si lo necesitas.
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
}
