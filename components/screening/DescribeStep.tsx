"use client";

import { ArrowLeft, ArrowRight, Keyboard, Mic } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";

import { AudioRecorder } from "@/components/screening/AudioRecorder";
import { Button } from "@/components/ui/Button";
import { useAudioRecorder, type Recording } from "@/lib/use-audio-recorder";

// Igual que en la API (app/ml/features.py): con menos palabras no se puede medir.
const MINIMUM_WORDS = 20;

export type Description = { mode: "audio"; recording: Recording } | { mode: "text"; text: string };

type Props = {
  onBack: () => void;
  onSubmit: (description: Description) => void;
};

function countWords(text: string) {
  return text.toLowerCase().match(/[a-záéíóúüñ']+/g)?.length ?? 0;
}

const GUIDE_QUESTIONS = ["¿Qué está pasando?", "¿Quiénes aparecen?", "¿Qué hace cada uno?", "¿Qué objetos ves?"];

export function DescribeStep({ onBack, onSubmit }: Props) {
  const [mode, setMode] = useState<"audio" | "text">("audio");
  const [text, setText] = useState("");
  const recorder = useAudioRecorder();
  const textId = useId();

  const words = countWords(text);
  const ready = mode === "audio" ? recorder.status === "recorded" && recorder.recording !== null : words >= MINIMUM_WORDS;

  function submit() {
    if (mode === "audio" && recorder.recording) onSubmit({ mode: "audio", recording: recorder.recording });
    if (mode === "text") onSubmit({ mode: "text", text });
  }

  return (
    <div className="animate-rise">
      <h1 className="text-display">Cuenta lo que ves</h1>
      <p className="mt-4 text-lead text-ink-soft">
        Mira la imagen con calma y describe todo lo que pasa, como si se lo contaras a alguien que no la ve.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        {/* La imagen queda a la vista mientras la persona habla. */}
        <figure className="lg:sticky lg:top-28 lg:self-start">
          <Image
            src="/images/cookie-theft.png"
            alt="Escena de cocina: un niño sube a un banquito que se tambalea para sacar galletas de un frasco del armario, una niña estira la mano, y una mujer seca un plato mientras el agua se desborda del fregadero."
            width={1365}
            height={768}
            priority
            sizes="(min-width: 1024px) 640px, 100vw"
            className="w-full rounded-lg border border-line bg-white"
          />
          <figcaption className="mt-4 flex flex-wrap gap-2">
            {GUIDE_QUESTIONS.map((question) => (
              <span key={question} className="rounded-full bg-tint px-3.5 py-1.5 text-base">
                {question}
              </span>
            ))}
          </figcaption>
        </figure>

        <div>
          <div role="tablist" aria-label="Cómo quieres responder" className="grid grid-cols-2 gap-1 rounded-full bg-tint p-1">
            {(
              [
                { value: "audio", label: "Hablar", icon: Mic },
                { value: "text", label: "Escribir", icon: Keyboard },
              ] as const
            ).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => {
                  recorder.stop(); // si estaba grabando, se guarda lo grabado y se apaga el micrófono
                  setMode(value);
                }}
                className={`flex h-12 items-center justify-center gap-2 rounded-full text-base font-bold transition ${
                  mode === value ? "bg-paper shadow-[var(--shadow-card)]" : "text-ink-soft hover:text-ink"
                }`}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </button>
            ))}
          </div>

          <div className="mt-5">
            {mode === "audio" ? (
              <AudioRecorder recorder={recorder} />
            ) : (
              <div>
                <label htmlFor={textId} className="sr-only">
                  Tu descripción
                </label>
                <textarea
                  id={textId}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  rows={9}
                  placeholder="Por ejemplo: En una cocina hay un niño subido a un banquito…"
                  className="block w-full rounded-lg border-2 border-line bg-paper p-5 text-lg leading-relaxed outline-none transition focus:border-ink"
                />
                <p className="mt-2 text-base text-ink-soft" aria-live="polite">
                  {words} {words === 1 ? "palabra" : "palabras"}
                  {words < MINIMUM_WORDS && ` · escribe al menos ${MINIMUM_WORDS}`}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-5" aria-hidden />
          Volver
        </Button>
        <Button size="lg" onClick={submit} disabled={!ready}>
          Ver mi resultado
          <ArrowRight className="size-5" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
