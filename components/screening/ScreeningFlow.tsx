"use client";

import { CircleAlert, RotateCcw } from "lucide-react";
import { useState } from "react";

import { AboutYouStep } from "@/components/screening/AboutYouStep";
import { AnalyzingState } from "@/components/screening/AnalyzingState";
import { DescribeStep, type Description } from "@/components/screening/DescribeStep";
import { ResultView } from "@/components/screening/ResultView";
import { StepProgress } from "@/components/screening/StepProgress";
import { Button } from "@/components/ui/Button";
import { FriendlyError, screenAudio, screenText, type Person, type ScreeningResult } from "@/lib/api";
import { blobToBase64 } from "@/lib/use-audio-recorder";

// La prueba como una secuencia simple de pantallas:
//
//   about ──► describe ──► analyzing ──► result
//                 ▲             │
//                 └── (error) ──┘
//
// Este componente solo decide qué pantalla mostrar y guarda los datos entre
// pantallas. Cada pantalla vive en su propio archivo.

type Screen = "about" | "describe" | "analyzing" | "result";

export function ScreeningFlow({ whatsappNumber }: { whatsappNumber: string }) {
  const [screen, setScreen] = useState<Screen>("about");
  const [person, setPerson] = useState<Person | null>(null);
  const [result, setResult] = useState<ScreeningResult | null>(null);
  const [error, setError] = useState("");
  // La última descripción enviada: si falla la conexión, se reintenta sin volver a grabar.
  const [lastDescription, setLastDescription] = useState<Description | null>(null);
  const [canRetry, setCanRetry] = useState(false);

  function goTo(next: Screen) {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function analyze(description: Description) {
    if (!person) return;
    setLastDescription(description);
    setError("");
    goTo("analyzing");

    try {
      const analysis =
        description.mode === "audio"
          ? await screenAudio(person, await blobToBase64(description.recording.blob), description.recording.format)
          : await screenText(person, description.text);
      setResult(analysis);
      goTo("result");
    } catch (caught) {
      const friendly = caught instanceof FriendlyError;
      setError(friendly ? caught.message : "Algo no salió bien. Prueba de nuevo en un momento.");
      setCanRetry(friendly ? caught.isTemporary : true);
      goTo("describe");
    }
  }

  function restart() {
    setResult(null);
    setError("");
    goTo("describe");
  }

  const step = screen === "about" ? 1 : screen === "result" ? 3 : 2;

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
      <StepProgress current={step} />

      {error && (
        <div role="alert" className="mt-8 flex items-start gap-3 rounded-lg border-2 border-risk/40 p-5">
          <CircleAlert className="mt-0.5 size-6 shrink-0 text-risk" aria-hidden />
          <div>
            <p className="text-lg">{error}</p>
            {canRetry && lastDescription && (
              <Button variant="secondary" className="mt-4" onClick={() => analyze(lastDescription)}>
                <RotateCcw className="size-5" aria-hidden />
                Intentar de nuevo
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="mt-10">
        {screen === "about" && (
          <AboutYouStep
            initial={person}
            onContinue={(answers) => {
              setPerson(answers);
              goTo("describe");
            }}
          />
        )}
        {screen === "describe" && <DescribeStep onBack={() => goTo("about")} onSubmit={analyze} />}
        {screen === "analyzing" && <AnalyzingState />}
        {screen === "result" && result && (
          <ResultView result={result} whatsappNumber={whatsappNumber} onRestart={restart} />
        )}
      </div>
    </div>
  );
}
