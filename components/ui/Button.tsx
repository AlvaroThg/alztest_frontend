import Link from "next/link";
import type { ComponentProps } from "react";

// Un solo lugar define cómo se ven los botones. Si cambia el estilo de marca,
// se cambia acá y se actualiza toda la web.

type Variant = "primary" | "secondary" | "ghost" | "inverted";
type Size = "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2.5 rounded-full font-bold transition duration-200 " +
  "active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";

const VARIANTS: Record<Variant, string> = {
  // Acción principal: azul lleno.
  primary: "bg-ink text-paper hover:bg-ink-soft",
  // Acción secundaria: borde.
  secondary: "border-2 border-line text-ink hover:border-ink hover:bg-tint",
  // Acción mínima: solo texto.
  ghost: "text-ink hover:bg-tint",
  // Sobre fondo azul (hero y cierre): papel lleno.
  inverted: "bg-on-brand text-brand hover:bg-on-brand-soft",
};

// Alturas de 52 y 60 px: muy por encima del mínimo táctil (44 px).
const SIZES: Record<Size, string> = {
  md: "h-13 px-6 text-base",
  lg: "h-15 px-8 text-lg",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function ButtonLink({ variant, size, className = "", ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
