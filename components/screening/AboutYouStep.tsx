"use client";

import { ArrowRight, Headphones, Smile, VolumeX } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/Button";
import type { Person, Sex } from "@/lib/api";

const MIN_AGE = 18;
const MAX_AGE = 110;

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: "female", label: "Mujer" },
  { value: "male", label: "Hombre" },
];

const TIPS = [
  { icon: VolumeX, text: "Busca un lugar sin ruido." },
  { icon: Headphones, text: "Ten el micrófono cerca." },
  { icon: Smile, text: "No hay respuestas buenas ni malas." },
];

type Props = {
  initial: Person | null;
  onContinue: (person: Person) => void;
};

export function AboutYouStep({ initial, onContinue }: Props) {
  const [ageText, setAgeText] = useState(initial ? String(initial.age) : "");
  const [sex, setSex] = useState<Sex | null>(initial?.sex ?? null);
  // Desmarcada por defecto: guardar el texto es opcional y la persona lo elige.
  const [allowTextStorage, setAllowTextStorage] = useState(initial?.allow_text_storage ?? false);
  const [showErrors, setShowErrors] = useState(false);
  const ageId = useId();
  const ageHelpId = useId();
  const consentHelpId = useId();

  const age = Number(ageText);
  const ageIsValid = ageText !== "" && age >= MIN_AGE && age <= MAX_AGE;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!ageIsValid || sex === null) {
      setShowErrors(true);
      return;
    }
    onContinue({ age, sex, allow_text_storage: allowTextStorage });
  }

  return (
    <form onSubmit={submit} noValidate className="animate-rise">
      <h1 className="text-display">Antes de empezar</h1>
      <p className="mt-4 text-lead text-ink-soft">
        Solo dos datos. El lenguaje cambia con la edad, y así comparamos mejor. No te pedimos nombre ni correo.
      </p>

      <div className="mt-10 grid gap-8 rounded-xl border border-line p-6 sm:p-8">
        <div>
          <label htmlFor={ageId} className="text-lg font-bold">
            ¿Cuántos años tienes?
          </label>
          <input
            id={ageId}
            inputMode="numeric"
            autoComplete="off"
            value={ageText}
            onChange={(event) => setAgeText(event.target.value.replace(/\D/g, "").slice(0, 3))}
            aria-describedby={ageHelpId}
            aria-invalid={showErrors && !ageIsValid}
            className="mt-3 block h-15 w-40 rounded-md border-2 border-line bg-paper px-5 text-2xl font-bold outline-none transition focus:border-ink"
            placeholder="Ej.: 58"
          />
          <p id={ageHelpId} className={`mt-2 text-base ${showErrors && !ageIsValid ? "font-semibold text-risk" : "text-ink-soft"}`}>
            {showErrors && !ageIsValid ? `Escribe una edad entre ${MIN_AGE} y ${MAX_AGE} años.` : "En años cumplidos."}
          </p>
        </div>

        <fieldset>
          <legend className="text-lg font-bold">Sexo</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {SEX_OPTIONS.map((option) => {
              const selected = sex === option.value;
              return (
                <label
                  key={option.value}
                  className={`flex h-15 min-w-36 cursor-pointer items-center gap-3 rounded-md border-2 px-5 text-lg font-semibold transition ${
                    selected ? "border-ink bg-tint" : "border-line hover:border-ink-faint"
                  }`}
                >
                  <input
                    type="radio"
                    name="sex"
                    value={option.value}
                    checked={selected}
                    onChange={() => setSex(option.value)}
                    className="size-5 accent-ink"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
          {showErrors && sex === null && <p className="mt-2 text-base font-semibold text-risk">Elige una opción.</p>}
        </fieldset>

        <div className="border-t border-line pt-6">
          <label className="flex cursor-pointer items-start gap-4">
            <input
              type="checkbox"
              checked={allowTextStorage}
              onChange={(event) => setAllowTextStorage(event.target.checked)}
              aria-describedby={consentHelpId}
              className="mt-1 size-6 shrink-0 accent-ink"
            />
            <span className="text-lg font-semibold">
              Acepto que se guarde el texto de mi descripción para mejorar alztest{" "}
              <span className="font-normal text-ink-soft">(opcional)</span>
            </span>
          </label>
          <p id={consentHelpId} className="mt-2 pl-10 text-base text-ink-soft">
            Tu voz nunca se guarda. Si marcas esta casilla, guardamos solo el texto de lo que dijiste, sin tu nombre.
            Si no la marcas, la prueba funciona igual.
          </p>
        </div>
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        {TIPS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 rounded-md bg-tint px-4 py-3.5 text-base">
            <Icon className="size-5 shrink-0" aria-hidden />
            {text}
          </li>
        ))}
      </ul>

      <Button type="submit" size="lg" className="mt-10 w-full sm:w-auto">
        Continuar
        <ArrowRight className="size-5" aria-hidden />
      </Button>
    </form>
  );
}
