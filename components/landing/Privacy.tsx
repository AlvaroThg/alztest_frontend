import { BookOpen, EyeOff, UserX } from "lucide-react";

import { Section } from "@/components/ui/Section";

// Cada afirmación de esta sección es verificable en el backend:
// - no se guarda audio ni texto: app/db/models.py (tabla screenings)
// - no se pide nombre ni correo: app/api/schemas.py (solo edad y sexo)
const PROMISES = [
  {
    icon: EyeOff,
    title: "No guardamos tu voz",
    text: "Tu grabación solo se usa para pasarla a texto. Nosotros no la guardamos, ni tampoco lo que dijiste.",
  },
  {
    icon: UserX,
    title: "No sabemos quién sos",
    text: "No pedimos nombre, correo ni teléfono. Solo guardamos el color del resultado, tu edad y tu sexo, para estadísticas.",
  },
  {
    icon: BookOpen,
    title: "Te explicamos la IA",
    text: "Te mostramos qué señales mira y de dónde viene el método. Sin cajas negras.",
  },
];

export function Privacy() {
  return (
    <Section
      id="privacidad"
      eyebrow="Tus datos"
      title="Tu privacidad no es letra chica."
      intro="Hablar de la memoria es algo íntimo. Por eso guardamos lo mínimo posible."
    >
      <ul className="mt-14 grid gap-10 md:grid-cols-3">
        {PROMISES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="border-t-2 border-ink pt-6">
            <Icon className="size-7" aria-hidden />
            <h3 className="mt-4 text-title">{title}</h3>
            <p className="mt-2 text-ink-soft">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
