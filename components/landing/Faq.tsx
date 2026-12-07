import { ChevronDown } from "lucide-react";

import { Section } from "@/components/ui/Section";

// Las preguntas salen de las dudas de la encuesta: no entender la IA,
// no entender el resultado, miedo a un resultado equivocado y privacidad.
const QUESTIONS = [
  {
    question: "¿alztest diagnostica Alzheimer?",
    answer:
      "No. alztest busca señales tempranas en el lenguaje que se asocian al Alzheimer y a otros cambios de la memoria. Es un primer paso para decidir si conviene consultar. El diagnóstico lo hace un profesional de la salud.",
  },
  {
    question: "¿Cómo funciona la inteligencia artificial?",
    answer:
      "Tu descripción se convierte en texto y medimos nueve señales del lenguaje: variedad de palabras, dudas, repeticiones, palabras vagas, cuántos detalles de la imagen nombras, entre otras. Un modelo aprendió qué combinación de esas señales aparece con más frecuencia cuando hay deterioro cognitivo.",
  },
  {
    question: "¿Y si el resultado se equivoca?",
    answer:
      "Puede pasar, como con cualquier prueba de cribado. Por eso el semáforo nunca dice que tienes algo: dice si vale la pena consultar. Si hay cansancio, nervios o ruido alrededor, repítela otro día.",
  },
  {
    question: "Me salió rojo. ¿Qué hago?",
    answer:
      "Respira: no es un diagnóstico. Pide una consulta con tu médico de cabecera, un neurólogo o un geriatra, y si puedes, lleva el informe. Muchas causas de olvidos se tratan: lo importante es saberlo a tiempo.",
  },
  {
    question: "¿Puedo hacer la prueba por un familiar?",
    answer:
      "Sí, pero la tiene que hacer la persona: es su voz la que analizamos. Puedes acompañarla, ayudarla con el celular y leer el resultado juntos.",
  },
  {
    question: "¿Cuánto cuesta?",
    answer: "El semáforo es gratis. El informe detallado para tu médico cuesta US$ 9, un solo pago, y es opcional.",
  },
  {
    question: "¿Cada cuánto conviene repetirla?",
    answer: "Cada 6 meses, o antes si notas cambios. Repetirla ayuda a ver si algo cambió con el tiempo.",
  },
  {
    question: "¿Con qué datos aprendió el modelo?",
    answer:
      "alztest está en etapa piloto. Las señales que mide vienen de décadas de investigación sobre el lenguaje y el deterioro cognitivo, en especial con la lámina Cookie Theft. El modelo de esta versión se entrenó con ejemplos de práctica construidos a partir de esa investigación y ajustados para parecerse a lo publicado. Lo vamos a reentrenar con datos reales: por eso, si aceptas, guardamos el texto de tu descripción (nunca el audio).",
  },
];

export function Faq() {
  return (
    <Section id="preguntas" eyebrow="Preguntas frecuentes" title="Lo que más nos preguntan.">
      <div className="mt-12 divide-y divide-line border-y border-line">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-5 text-lg font-bold">
              {question}
              <ChevronDown className="size-6 shrink-0 transition group-open:rotate-180" aria-hidden />
            </summary>
            <p className="max-w-3xl pb-7 text-ink-soft">{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
