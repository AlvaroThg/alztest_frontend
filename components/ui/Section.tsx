import type { ReactNode } from "react";

// Contenedor estándar de cada bloque de la página: mismo ancho y aire en todas.

type SectionProps = {
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function Section({ id, eyebrow, title, intro, children, className = "" }: SectionProps) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28 ${className}`}>
      {(eyebrow || title || intro) && (
        <header className="max-w-2xl">
          {eyebrow && <p className="text-eyebrow text-ink-soft">{eyebrow}</p>}
          {title && <h2 className="mt-3 text-display text-balance">{title}</h2>}
          {intro && <p className="mt-5 text-lead text-ink-soft">{intro}</p>}
        </header>
      )}
      {children}
    </section>
  );
}
