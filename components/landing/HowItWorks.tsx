import { Eye, Image as ImageIcon, MessageSquareText, Shapes, UserRound, Waves } from "lucide-react";

import { Section } from "@/components/ui/Section";

const STEPS = [
  {
    icon: UserRound,
    title: "Cuéntanos tu edad",
    text: "Solo tu edad y tu sexo. Sin nombre, sin correo y sin crear una cuenta.",
  },
  {
    icon: ImageIcon,
    title: "Describe una imagen",
    text: "Miras una escena de cocina y cuentas todo lo que ves, hablando o escribiendo, durante unos 90 segundos.",
  },
  {
    icon: MessageSquareText,
    title: "Mira tu semáforo",
    text: "Ves tu resultado explicado en palabras simples, con lo que conviene hacer después.",
  },
];

// Las mismas tres ideas que muestra el resultado (ver la API: signal_groups).
const WHAT_WE_LISTEN = [
  {
    icon: Shapes,
    title: "Variedad de palabras",
    text: "Si usas palabras distintas o repites siempre las mismas.",
  },
  {
    icon: Waves,
    title: "Fluidez",
    text: "Si las frases salen de corrido o con muchas dudas y palabras que no aparecen.",
  },
  {
    icon: Eye,
    title: "Detalles de la imagen",
    text: "Cuántas cosas de la escena nombras, y con qué precisión.",
  },
];

export function HowItWorks() {
  return (
    <div className="bg-tint">
      <Section
        id="como-funciona"
        eyebrow="Cómo funciona"
        title="Tres pasos. Sin salir de tu casa."
        intro="Se basa en la lámina «Cookie Theft», que forma parte del Boston Diagnostic Aphasia Examination (1972) y se usa en la evaluación clínica del lenguaje."
      >
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="relative rounded-lg bg-paper p-7 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between">
                <span className="flex size-13 items-center justify-center rounded-full bg-ink text-paper">
                  <Icon className="size-6" aria-hidden />
                </span>
                <span className="text-5xl font-extrabold text-line" aria-hidden>
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-title">{title}</h3>
              <p className="mt-2 text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-10 rounded-xl bg-paper p-8 md:grid-cols-[1fr_1.6fr] md:p-12">
          <div>
            <p className="text-eyebrow text-ink-soft">Qué escucha alztest</p>
            <h3 className="mt-3 text-headline">No importa qué tan lindo lo cuentes.</h3>
            <p className="mt-4 text-ink-soft">
              Una inteligencia artificial mide cómo usas el lenguaje. No juzga si tu descripción está bien o mal.
            </p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3">
            {WHAT_WE_LISTEN.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon className="size-7" aria-hidden />
                <p className="mt-3 text-lg font-bold">{title}</p>
                <p className="mt-1 text-base text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  );
}
