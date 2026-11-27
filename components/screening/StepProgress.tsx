const STEP_NAMES = ["Sobre vos", "La imagen", "Tu resultado"];

/** "Paso 2 de 3" con una barra: la persona siempre sabe cuánto falta. */
export function StepProgress({ current }: { current: 1 | 2 | 3 }) {
  return (
    <div>
      <p className="text-base font-semibold text-ink-soft" aria-live="polite">
        Paso {current} de {STEP_NAMES.length} · <span className="text-ink">{STEP_NAMES[current - 1]}</span>
      </p>
      <ol className="mt-3 grid grid-cols-3 gap-2" aria-hidden>
        {STEP_NAMES.map((name, index) => (
          <li
            key={name}
            className={`h-1.5 rounded-full transition-colors duration-500 ${index < current ? "bg-ink" : "bg-line"}`}
          />
        ))}
      </ol>
    </div>
  );
}
