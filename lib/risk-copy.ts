import type { RiskLevel } from "@/lib/api";

// Todo lo que decimos sobre cada color del semáforo, en un solo lugar.
// Tono de marca: cercano, calmado, sin alarmar. Voseo.
// Palabras que NO usamos: paciente, demencia, enfermo, grave.

type RiskCopy = {
  title: string;
  summary: string;
  nextSteps: string[];
  dotClass: string;
  haloClass: string;
};

export const RISK_COPY: Record<RiskLevel, RiskCopy> = {
  green: {
    title: "Sin señales de alerta",
    summary: "Tu forma de describir la imagen no muestra señales que pidan una consulta por ahora.",
    nextSteps: [
      "Seguí con tu rutina: leer, conversar y moverte cuidan tu memoria.",
      "Repetí la prueba en 6 meses para ver cómo seguís.",
      "Si notás cambios antes, hacela de nuevo cuando quieras.",
    ],
    dotClass: "bg-ok",
    haloClass: "bg-ok/25",
  },
  amber: {
    title: "Señales a observar",
    summary: "Encontramos algunas señales en tu forma de hablar. No es motivo de alarma, pero conviene prestarles atención.",
    nextSteps: [
      "Repetí la prueba en unas semanas, en un momento tranquilo.",
      "Si los olvidos te preocupan, comentalo en tu próxima consulta médica.",
      "El informe para tu médico te ayuda a llevar algo concreto.",
    ],
    dotClass: "bg-warn",
    haloClass: "bg-warn/25",
  },
  red: {
    title: "Vale la pena consultar",
    summary:
      "Encontramos varias señales en tu forma de hablar. No es un diagnóstico: es una buena razón para hablar con un profesional.",
    nextSteps: [
      "Pedí una consulta con tu médico de cabecera, un neurólogo o un geriatra.",
      "Llevá el informe: le muestra al médico qué señales encontramos.",
      "Si podés, andá a la consulta con alguien de confianza.",
    ],
    dotClass: "bg-risk",
    haloClass: "bg-risk/25",
  },
};

export const RISK_ORDER: RiskLevel[] = ["green", "amber", "red"];
