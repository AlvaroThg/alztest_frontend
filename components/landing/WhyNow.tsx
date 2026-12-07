import { Section } from "@/components/ui/Section";

// Las cuatro barreras que frenan una consulta (encuesta propia y plan de
// marketing) y cómo responde alztest a cada una.

const BARRIERS = [
  { problem: "Consultar cuesta", answer: "El semáforo es gratis. Sin tarjeta y sin registrarte." },
  { problem: "Hay que esperar", answer: "Tu resultado aparece en el momento, apenas terminas.", note: true },
  { problem: "No sabes a quién ir", answer: "El resultado te dice qué conviene hacer, y el informe lo lee tu médico." },
  { problem: "Da vergüenza", answer: "Lo haces a solas, desde tu casa, cuando quieras." },
];

export function WhyNow() {
  return (
    <Section
      eyebrow="¿Te pasó?"
      title="Se te trabó una palabra. La tenías ahí, y no salía."
      intro="Le pasa a casi todos, y la mayoría de las veces es normal. Pero quedarse con la duda no ayuda: consultar cuesta, hay que esperar y muchas veces no sabes por dónde empezar."
    >
      <ul className="mt-14 grid gap-5 sm:grid-cols-2">
        {BARRIERS.map((item) => (
          <li key={item.problem} className="rounded-lg border border-line p-7">
            <p className="text-base font-semibold text-ink-soft line-through decoration-ink-faint decoration-2">
              {item.problem}
            </p>
            <p className="mt-2 text-title">
              {item.answer}
              {item.note && <sup className="ml-0.5 text-base text-ink-soft">*</sup>}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-ink-soft">
        * En Bolivia, un turno con neurología puede tardar de tres a cuatro meses (Defensoría del Pueblo).
      </p>
    </Section>
  );
}
