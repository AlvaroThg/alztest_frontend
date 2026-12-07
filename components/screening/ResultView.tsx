"use client";

import { Check, Eye, FileText, Info, MessageCircle, RotateCcw, Share2 } from "lucide-react";

import { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";
import type { ScreeningResult } from "@/lib/api";
import { REPORT_CONTENTS, REPORT_PRICE } from "@/lib/report";
import { RISK_COPY } from "@/lib/risk-copy";
import { chatLink, shareLink } from "@/lib/whatsapp";

type Props = {
  result: ScreeningResult;
  whatsappNumber: string;
  onRestart: () => void;
};

/** Código corto que la persona menciona al pedir el informe (el equipo lo busca en el panel). */
function shortCode(screeningId: string) {
  return screeningId.slice(0, 8).toUpperCase();
}

export function ResultView({ result, whatsappNumber, onRestart }: Props) {
  const copy = RISK_COPY[result.risk_level];
  const code = shortCode(result.screening_id);
  const siteUrl = window.location.origin;

  const reportMessage = `Hola, hice la prueba de alztest y quiero el informe para mi médico (${REPORT_PRICE}). Mi código es ${code}.`;
  const familyMessage = `Hice alztest, una prueba de lenguaje de 90 segundos. Mi resultado: «${copy.title}». ¿Lo charlamos? ${siteUrl}`;

  return (
    <div className="animate-rise">
      {/* 1. El semáforo */}
      <section className="rounded-xl border border-line p-7 sm:p-10" aria-labelledby="result-title">
        <p className="text-eyebrow text-ink-soft">Tu resultado</p>
        <div className="mt-5 flex items-start gap-5">
          <span className="relative mt-1 flex size-16 shrink-0 items-center justify-center" aria-hidden>
            <span className={`absolute inset-0 rounded-full ${copy.haloClass}`} />
            <span className={`size-8 rounded-full ${copy.dotClass}`} />
          </span>
          <div>
            <h1 id="result-title" className="text-display">
              {copy.title}
            </h1>
            <p className="mt-3 text-lead text-ink-soft">{copy.summary}</p>
          </div>
        </div>
      </section>

      {/* 2. Qué miramos (responde a "no entiendo el resultado") */}
      <section className="mt-8" aria-labelledby="signals-title">
        <h2 id="signals-title" className="text-headline">
          Qué miramos
        </h2>
        <ul className="mt-5 grid gap-3">
          {result.signal_groups.map((group) => (
            <li key={group.key} className="flex flex-col gap-3 rounded-lg bg-tint p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-lg font-bold">{group.label}</p>
                <p className="text-base text-ink-soft">{group.description}</p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-2 self-start rounded-full px-4 py-2 text-base font-bold sm:self-center ${
                  group.needs_attention ? "bg-ink text-paper" : "bg-paper"
                }`}
              >
                {group.needs_attention ? <Eye className="size-4" aria-hidden /> : <Check className="size-4" aria-hidden />}
                {group.needs_attention ? "Para observar" : "Como se espera"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Qué hacer ahora */}
      <section className="mt-10" aria-labelledby="next-title">
        <h2 id="next-title" className="text-headline">
          Qué puedes hacer ahora
        </h2>
        <ol className="mt-5 space-y-3">
          {copy.nextSteps.map((step, index) => (
            <li key={step} className="flex gap-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-base font-bold text-paper">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Informe de US$ 9 (acción C1 del plan de marketing) */}
      <section className="on-brand mt-10 rounded-xl bg-brand p-7 text-on-brand sm:p-10" aria-labelledby="report-title">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-center gap-3">
            <FileText className="size-7" aria-hidden />
            <h2 id="report-title" className="text-headline">
              Informe para tu médico
            </h2>
          </div>
          <p>
            <span className="text-display">{REPORT_PRICE}</span>
            <span className="ml-2 text-on-brand-soft">pago único</span>
          </p>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {REPORT_CONTENTS.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <Check className="mt-1 size-5 shrink-0" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        {whatsappNumber ? (
          <a
            href={chatLink(whatsappNumber, reportMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses("inverted", "lg", "mt-8")}
          >
            <MessageCircle className="size-5" aria-hidden />
            Pedir mi informe por WhatsApp
          </a>
        ) : (
          <p className="mt-8 rounded-md bg-brand-raised px-5 py-4 text-base">Muy pronto vas a poder pedirlo desde acá.</p>
        )}
        <p className="mt-4 text-base text-on-brand-soft">
          Tu código de prueba: <span className="font-bold tracking-wider text-on-brand">{code}</span>
        </p>
      </section>

      {/* 5. Compartir (acción C2/F3 del plan) */}
      <section className="mt-10 flex flex-col gap-4 rounded-xl border border-line p-7 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-title">Cuéntaselo a alguien de confianza</p>
          <p className="text-base text-ink-soft">Conversarlo ayuda. Tú eliges a quién y qué enviar.</p>
        </div>
        <a
          href={shareLink(familyMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses("secondary", "md", "shrink-0")}
        >
          <Share2 className="size-5" aria-hidden />
          Compartir por WhatsApp
        </a>
      </section>

      {result.model_is_demo && (
        <p className="mt-8 flex items-start gap-3 rounded-md bg-tint p-5 text-base text-ink-soft">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
          alztest está en etapa piloto: el modelo todavía se está ajustando con datos reales. Toma este resultado como
          una orientación.
        </p>
      )}

      <p className="mt-6 text-base text-ink-soft">
        Este resultado no es un diagnóstico y no reemplaza a tu médico. Te ayuda a llegar a la consulta con algo
        concreto.
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button variant="secondary" onClick={onRestart}>
          <RotateCcw className="size-5" aria-hidden />
          Hacer la prueba de nuevo
        </Button>
        <ButtonLink href="/" variant="ghost">
          Volver al inicio
        </ButtonLink>
      </div>
    </div>
  );
}
