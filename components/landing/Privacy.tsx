import { BookOpen, EyeOff, UserX } from "lucide-react";

import { Section } from "@/components/ui/Section";

// Cada afirmación de esta sección es verificable en el backend:
// - el audio nunca se guarda; el texto, solo con la casilla marcada:
//   app/db/models.py (tabla screenings) y app/services/screening_service.py
// - no se pide nombre ni correo: app/api/schemas.py (solo edad y sexo)
const PROMISES = [
  {
    icon: EyeOff,
    title: "No guardamos tu voz",
    text: "Tu grabación solo se usa para pasarla a texto y se descarta. El texto de lo que dijiste se guarda únicamente si marcas que estás de acuerdo, para mejorar alztest.",
  },
  {
    icon: UserX,
    title: "No sabemos quién eres",
    text: "No pedimos nombre, correo ni teléfono. Guardamos el color del resultado, las señales medidas, tu edad y tu sexo, para estadísticas.",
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
