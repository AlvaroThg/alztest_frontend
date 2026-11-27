"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { PulseIndicator } from "@/components/screening/PulseIndicator";

// La escena 3D (un cerebro del que sale información hacia una hoja de test) se
// descarga recién cuando aparece esta pantalla, y nunca en el servidor.
// Mientras tanto, y si el navegador no puede dibujar en 3D, se ven las ondas.
const BrainScene = dynamic(() => import("@/components/screening/BrainScene").then((module) => module.BrainScene), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center">
      <PulseIndicator />
    </div>
  ),
});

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
    <div className="flex flex-col items-center py-6 text-center sm:py-10" role="status">
      <div className="aspect-[4/5] w-full max-w-sm sm:aspect-[16/9] sm:max-w-3xl" aria-hidden>
        <BrainScene />
      </div>
      <p className="mt-6 text-headline">Un momento</p>
      <p className="mt-3 text-lead text-ink-soft" aria-live="polite">
        {MESSAGES[index]}
      </p>
    </div>
  );
}
