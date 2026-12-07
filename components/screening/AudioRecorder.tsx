"use client";

import { Mic, RotateCcw, Square, Upload } from "lucide-react";

import { Button } from "@/components/ui/Button";
import type { useAudioRecorder } from "@/lib/use-audio-recorder";

// Meta de la prueba: 90 segundos. No es un límite: es una guía.
const TARGET_SECONDS = 90;

type Recorder = ReturnType<typeof useAudioRecorder>;

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/** Anillo que se completa a los 90 segundos. */
function ProgressRing({ seconds }: { seconds: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(seconds / TARGET_SECONDS, 1);
  return (
    <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
      <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="6" className="stroke-line" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-ink transition-[stroke-dashoffset] duration-1000 ease-linear"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - progress)}
      />
    </svg>
  );
}

export function AudioRecorder({ recorder }: { recorder: Recorder }) {
  const { status, seconds, recording, error, start, stop, reset, loadFile } = recorder;
  const reachedTarget = seconds >= TARGET_SECONDS;

  if (status === "recorded" && recording) {
    return (
      <div className="rounded-lg bg-tint p-6">
        <p className="text-lg font-bold">¡Listo! Escucha tu grabación si quieres.</p>
        <audio controls src={recording.url} className="mt-4 w-full" />
        <Button variant="secondary" onClick={reset} className="mt-4">
          <RotateCcw className="size-5" aria-hidden />
          Grabar de nuevo
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center rounded-lg bg-tint px-6 py-10 text-center">
      <div className="relative flex size-40 items-center justify-center">
        {status === "recording" && <ProgressRing seconds={seconds} />}
        {status === "recording" ? (
          <button
            type="button"
            onClick={stop}
            aria-label="Terminar la grabación"
            className="relative flex size-28 items-center justify-center rounded-full bg-ink text-paper transition hover:bg-ink-soft active:scale-95"
          >
            <Square className="size-9 fill-current" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            aria-label="Empezar a grabar"
            className="relative flex size-32 items-center justify-center rounded-full bg-ink text-paper transition hover:bg-ink-soft active:scale-95"
          >
            <span className="absolute inset-0 animate-soft-pulse rounded-full bg-ink/40" aria-hidden />
            <Mic className="relative size-12" aria-hidden />
          </button>
        )}
      </div>

      <div className="mt-6 min-h-20" aria-live="polite">
        {status === "recording" ? (
          <>
            <p className="text-3xl font-extrabold tabular-nums">{formatClock(seconds)}</p>
            <p className="mt-1 text-base text-ink-soft">
              {reachedTarget
                ? "¡Muy bien! Puedes terminar cuando quieras."
                : "Te escuchamos. Cuenta todo lo que veas, sin apuro."}
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-bold">Toca el micrófono para empezar</p>
            <p className="mt-1 text-base text-ink-soft">Habla unos 90 segundos y toca el cuadrado para terminar.</p>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 max-w-md text-base font-semibold text-risk">
          {error}
        </p>
      )}

      {status === "idle" && (
        <label className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-base font-semibold text-ink-soft underline-offset-4 hover:underline">
          <Upload className="size-4" aria-hidden />
          o sube un archivo de audio
          <input
            type="file"
            accept="audio/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) loadFile(file);
            }}
          />
        </label>
      )}
    </div>
  );
}
