import { ArrowRight } from "lucide-react";

import { Isotype } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

export function FinalCta() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
      <div className="on-brand relative overflow-hidden rounded-xl bg-brand px-8 py-16 text-on-brand md:px-16 md:py-20">
        <Isotype className="pointer-events-none absolute -bottom-10 -right-6 size-72 text-brand-line" />
        <div className="relative max-w-xl">
          <h2 className="text-display">Que nadie llegue tarde a saberlo.</h2>
          <p className="mt-5 text-lead text-on-brand-soft">
            Son 90 segundos. Hacelo cuando quieras, desde tu casa. Y si el resultado te da tranquilidad, mejor todavía.
          </p>
          <ButtonLink href="/prueba" variant="inverted" size="lg" className="mt-9">
            Hacer la prueba gratis
            <ArrowRight className="size-5" aria-hidden />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
