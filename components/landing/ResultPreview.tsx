import { Check, FileText, Timer } from "lucide-react";

// Vista previa del resultado, para que la persona vea ANTES de empezar qué va a
// recibir (reduce la duda "¿lo voy a entender?", que tenía el 30% de la encuesta).
// Es una ilustración: los datos son de ejemplo.

const EXAMPLE_SIGNALS = ["Variedad de palabras", "Fluidez", "Detalles de la imagen"];

export function ResultPreview() {
  return (
    <figure className="relative mx-auto w-full max-w-md animate-rise [animation-delay:120ms]" aria-label="Ejemplo de resultado">
      <div className="rounded-xl bg-paper p-7 text-ink shadow-[var(--shadow-float)]">
        <div className="flex items-center justify-between">
          <p className="text-eyebrow text-ink-soft">Tu resultado</p>
          <p className="rounded-full bg-tint px-3 py-1 text-sm font-semibold text-ink-soft">Ejemplo</p>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <span className="relative flex size-12 shrink-0 items-center justify-center">
            <span className="absolute inset-0 animate-soft-pulse rounded-full bg-ok/30" />
            <span className="size-6 rounded-full bg-ok" />
          </span>
          <div>
            <p className="text-title">Sin señales de alerta</p>
            <p className="text-base text-ink-soft">Repítela en 6 meses.</p>
          </div>
        </div>

        <ul className="mt-6 space-y-2.5">
          {EXAMPLE_SIGNALS.map((signal) => (
            <li key={signal} className="flex items-center justify-between rounded-md bg-tint px-4 py-3 text-base">
              <span className="font-semibold">{signal}</span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink-soft">
                <Check className="size-4" aria-hidden />
                Como se espera
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center gap-3 rounded-md border-2 border-dashed border-line px-4 py-3">
          <FileText className="size-5 shrink-0" aria-hidden />
          <p className="text-base">
            <span className="font-bold">Informe para tu médico</span>
            <span className="text-ink-soft"> · US$ 9</span>
          </p>
        </div>
      </div>

      <div className="absolute -left-5 -top-5 flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-ink shadow-[var(--shadow-card)] sm:-left-8">
        <Timer className="size-5" aria-hidden />
        <span className="text-base font-bold">90 s</span>
      </div>
    </figure>
  );
}
