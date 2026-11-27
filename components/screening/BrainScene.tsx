"use client";

import { useEffect, useRef, useState } from "react";

import { PulseIndicator } from "@/components/screening/PulseIndicator";
import { createBrainScene } from "@/lib/brain-scene";

// Monta la escena 3D (lib/brain-scene.ts) y la desarma al salir de la pantalla.
// Este archivo se carga solo en el navegador y solo cuando hace falta
// (ver AnalyzingState): Three.js no pesa en la página de inicio.

function browserSupportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function BrainScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Se calcula una sola vez. Es seguro leer `document` acá porque el componente
  // se importa con ssr: false: nunca se ejecuta en el servidor.
  const [canDraw3D] = useState(browserSupportsWebGL);

  useEffect(() => {
    const container = containerRef.current;
    if (!canDraw3D || !container) return;
    try {
      const scene = createBrainScene(container);
      return () => scene.dispose();
    } catch {
      // Sin contexto 3D disponible (por ejemplo, demasiadas pestañas con 3D): queda el recuadro vacío.
      return undefined;
    }
  }, [canDraw3D]);

  if (!canDraw3D) {
    return (
      <div className="grid size-full place-items-center">
        <PulseIndicator />
      </div>
    );
  }
  return <div ref={containerRef} className="size-full" />;
}
