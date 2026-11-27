// Ondas que laten: se muestran mientras se descarga la escena 3D, o en su
// lugar si el navegador no puede dibujar en 3D (sin WebGL).
export function PulseIndicator() {
  return (
    <span className="relative flex size-24 items-center justify-center" aria-hidden>
      <span className="absolute inset-0 animate-soft-pulse rounded-full bg-ink/30" />
      <span className="absolute inset-3 animate-soft-pulse rounded-full bg-ink/30 [animation-delay:400ms]" />
      <span className="size-8 rounded-full bg-ink" />
    </span>
  );
}
