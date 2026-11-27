"use client";

import { useEffect, useState } from "react";

// Mensajes que se van alternando mientras se analiza: la espera se siente
// más corta cuando la persona sabe qué está pasando.
const MESSAGES = [
  "Escuchando tu descripción…",
  "Midiendo la variedad de tus palabras…",
  "Revisando la fluidez de tus frases…",
  "Contando los detalles de la imagen…",
  "Preparando tu resultado…",
];

export function AnalyzingState() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((value) => Math.min(value + 1, MESSAGES.length - 1)), 2200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center py-20 text-center" role="status">
      <span className="relative flex size-24 items-center justify-center" aria-hidden>
        <span className="absolute inset-0 animate-soft-pulse rounded-full bg-ink/30" />
        <span className="absolute inset-3 animate-soft-pulse rounded-full bg-ink/30 [animation-delay:400ms]" />
        <span className="size-8 rounded-full bg-ink" />
      </span>
      <p className="mt-10 text-headline">Un momento</p>
      <p className="mt-3 text-lead text-ink-soft" aria-live="polite">
        {MESSAGES[index]}
      </p>
    </div>
  );
}
