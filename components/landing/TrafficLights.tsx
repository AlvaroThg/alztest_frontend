import { Section } from "@/components/ui/Section";
import { RISK_COPY, RISK_ORDER } from "@/lib/risk-copy";

export function TrafficLights() {
  return (
    <Section
      id="resultado"
      eyebrow="El resultado"
      title="Un semáforo que se entiende."
      intro="Sin números difíciles ni palabras técnicas. Cada color viene con una explicación y con lo que conviene hacer."
    >
      <ul className="mt-14 grid gap-5 md:grid-cols-3">
        {RISK_ORDER.map((level) => {
          const copy = RISK_COPY[level];
          return (
            <li key={level} className="rounded-lg border border-line p-7">
              <span className="relative flex size-12 items-center justify-center" aria-hidden>
                <span className={`absolute inset-0 rounded-full ${copy.haloClass}`} />
                <span className={`size-6 rounded-full ${copy.dotClass}`} />
              </span>
              <h3 className="mt-5 text-title">{copy.title}</h3>
              <p className="mt-2 text-ink-soft">{copy.summary}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-8 max-w-2xl text-base text-ink-soft">
        El semáforo no es un diagnóstico. Señala si tu forma de hablar muestra cambios que vale la pena conversar con
        un profesional.
      </p>
    </Section>
  );
}
