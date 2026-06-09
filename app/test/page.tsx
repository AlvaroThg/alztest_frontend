"use client";

import Image from "next/image";
import { useState, useRef } from "react";

export default function Home() {
  const [edad, setEdad] = useState<number | "">(65);
  const [generoFem, setGeneroFem] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [inputMode, setInputMode] = useState<"audio" | "text">("audio");

  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioBase64, setAudioBase64] = useState("");
  const [audioFormat, setAudioFormat] = useState("wav");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const [inputText, setInputText] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    text_en: string;
    features: { ttr: number; mlu: number; pausas: number; densidad_semantica: number };
    prediction: number;
    result: string;
    probability: number;
    semantic_probability: number | null;
    semantic_risk: boolean | null;
    semantic_label: string | null;
  } | null>(null);
  const [error, setError] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setAudioFormat("webm");

        console.log("🎵 Audio blob creado:", {
          size: blob.size,
          type: blob.type,
        });

        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(",")[1];
          setAudioBase64(base64);
          console.log("✅ Base64 extraído:", {
            length: base64.length,
            preview: base64.substring(0, 50) + "...",
          });
        };
        reader.readAsDataURL(blob);

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch {
      setError("No se pudo acceder al micrófono. Verifique los permisos.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setAudioBlob(file);
    setAudioUrl(url);

    const ext = file.name.split(".").pop() ?? "wav";
    setAudioFormat(ext);

    console.log("📁 Archivo subido:", {
      name: file.name,
      size: file.size,
      type: file.type,
      format: ext,
    });

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      setAudioBase64(base64);
      console.log("✅ Base64 del archivo:", {
        length: base64.length,
        preview: base64.substring(0, 50) + "...",
      });
    };
    reader.readAsDataURL(file);
  };

  const clearAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl("");
    setAudioBase64("");
    setAudioFormat("wav");
    setRecordingTime(0);
  };

  const canAnalyze = () => {
    if (inputMode === "audio") {
      return audioBase64 !== "";
    }
    return inputText.trim().length > 0;
  };

  const analyze = async () => {
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      let endpoint = "";
      let payload = {};

      if (inputMode === "audio") {
        if (!audioBase64) {
          throw new Error("Grabe o suba un audio primero.");
        }
        if (edad === "" || edad < 0 || edad > 120) {
          throw new Error("Ingrese una edad válida (0-120).");
        }
        endpoint = "/api/detectai/pipeline";
        payload = {
          edad,
          genero_fem: generoFem,
          audio_base64: audioBase64,
          audio_format: audioFormat,
        };
        console.log("📤 Enviando audio al backend:", {
          endpoint,
          edad,
          genero_fem: generoFem,
          audio_format: audioFormat,
          audio_base64_length: audioBase64.length,
          audio_base64_preview: audioBase64.substring(0, 50) + "...",
        });
      } else {
        if (!inputText.trim()) {
          throw new Error("Escriba una descripción primero.");
        }
        if (edad === "" || edad < 0 || edad > 120) {
          throw new Error("Ingrese una edad válida (0-120).");
        }
        endpoint = "/api/detectai/pipeline/text";
        payload = {
          edad,
          genero_fem: generoFem,
          text_es: inputText,
        };
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      console.log("📥 Respuesta del backend:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => null)) as { detail?: string } | null;
        console.error("❌ Error del backend:", errorData);
        throw new Error(errorData?.detail ?? "No se pudo completar el análisis.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setIsLoading(false);
    }
  };

  const isRisk = result?.result === "Riesgo de Deterioro Cognitivo";

  return (
    <main className="mx-auto w-full max-w-[820px] px-6 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-8">

        {/* Hero */}
        <header className="text-center">
          <Image
            src="/logo.png"
            alt="CogniScan"
            width={64}
            height={64}
            className="mx-auto h-16 w-auto"
            priority
          />
          <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-secondary-container px-4 py-1.5 text-sm font-semibold text-on-secondary-container">
            <span className="size-2 rounded-full bg-secondary" />
            Evaluación cognitiva
          </span>
          <h1 className="mt-5 text-headline text-primary">
            Análisis del habla CogniScan
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-body text-on-surface-variant">
            Una evaluación guiada para la detección temprana de deterioro
            cognitivo. Complete cada paso con calma.
          </p>
        </header>

        {/* Paso 1 — Datos demográficos */}
        <section className="rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical)]">
          <div className="flex items-center gap-4 border-b border-outline-variant/70 px-6 py-5">
            <StepBadge n={1} />
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Paso 1</p>
              <h2 className="text-title text-on-surface">Datos demográficos</h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-8 p-6">
            <label className="flex flex-col gap-2.5">
              <span className="text-base font-semibold text-on-surface">Edad <span className="font-normal text-on-surface-variant">(0–120)</span></span>
              <input
                className="h-14 w-36 rounded-lg border border-outline-variant bg-surface-low px-4 text-body text-on-surface outline-none transition focus:border-secondary focus:bg-surface-lowest focus:ring-4 focus:ring-secondary/15"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={edad}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setEdad(val === "" ? "" : Math.min(120, Number(val)));
                }}
              />
            </label>
            <fieldset className="flex flex-col gap-2.5">
              <legend className="mb-2.5 text-base font-semibold text-on-surface">Género</legend>
              <div className="flex flex-wrap gap-3">
                {[
                  { label: "Masculino", val: 0 },
                  { label: "Femenino", val: 1 },
                ].map((opt) => (
                  <label
                    key={opt.val}
                    className={
                      generoFem === opt.val
                        ? "flex h-14 cursor-pointer items-center gap-3 rounded-lg border-2 border-secondary bg-secondary-container/40 px-5 text-body font-medium text-on-surface transition"
                        : "flex h-14 cursor-pointer items-center gap-3 rounded-lg border border-outline-variant bg-surface-lowest px-5 text-body font-medium text-on-surface-variant transition hover:border-outline"
                    }
                  >
                    <input
                      type="radio"
                      name="genero"
                      checked={generoFem === opt.val}
                      onChange={() => setGeneroFem(opt.val)}
                      className="size-6 accent-secondary"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </section>

        {/* Paso 2 — Describa la imagen */}
        <section className="rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical)]">
          <div className="flex items-center gap-4 border-b border-outline-variant/70 px-6 py-5">
            <StepBadge n={2} />
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Paso 2</p>
              <h2 className="text-title text-on-surface">Describa la imagen</h2>
            </div>
          </div>
          <div className="flex flex-col gap-6 p-6">
            {!imageError ? (
              <img
                src="/images/cookie-theft.png"
                alt="Cookie Theft Picture"
                className="w-full rounded-lg border border-outline-variant bg-surface-lowest"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="flex h-80 items-center justify-center rounded-lg border-2 border-dashed border-outline-variant bg-surface-low">
                <div className="text-center">
                  <p className="text-body font-semibold text-on-surface">Imagen Cookie Theft</p>
                  <p className="text-sm text-on-surface-variant">La imagen no está disponible</p>
                </div>
              </div>
            )}
            <div className="rounded-lg border border-outline-variant bg-surface-low p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-secondary">Preguntas guía</h3>
              <ul className="mt-4 grid gap-x-8 gap-y-3.5 text-body text-on-surface sm:grid-cols-2">
                {[
                  "¿Qué está pasando en esta imagen?",
                  "¿Qué personas ves?",
                  "¿Qué está haciendo cada una?",
                  "¿Qué objetos puedes identificar?",
                  "¿Hay algo inusual sucediendo?",
                ].map((q) => (
                  <li key={q} className="flex items-start gap-3">
                    <span className="mt-2 block size-2 shrink-0 rounded-full bg-secondary" />
                    {q}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Paso 3 — Capture su descripción */}
        <section className="rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical)]">
          <div className="flex items-center gap-4 border-b border-outline-variant/70 px-6 py-5">
            <StepBadge n={3} />
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Paso 3</p>
              <h2 className="text-title text-on-surface">Capture su descripción</h2>
            </div>
          </div>
          <div className="flex flex-col gap-6 p-6">
            <div className="inline-flex w-full gap-1 rounded-lg bg-surface-container p-1 sm:w-auto sm:self-start">
              <button
                type="button"
                className={
                  inputMode === "audio"
                    ? "flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-surface-lowest px-6 text-base font-semibold text-primary shadow-sm transition"
                    : "flex h-12 flex-1 items-center justify-center gap-2 rounded-md px-6 text-base font-semibold text-on-surface-variant transition hover:text-on-surface"
                }
                onClick={() => setInputMode("audio")}
              >
                Grabar audio
              </button>
              <button
                type="button"
                className={
                  inputMode === "text"
                    ? "flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-surface-lowest px-6 text-base font-semibold text-primary shadow-sm transition"
                    : "flex h-12 flex-1 items-center justify-center gap-2 rounded-md px-6 text-base font-semibold text-on-surface-variant transition hover:text-on-surface"
                }
                onClick={() => setInputMode("text")}
              >
                Escribir texto
              </button>
            </div>

            {inputMode === "audio" && (
              <div className="space-y-4">
                {!audioBlob && !isRecording && (
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      className="flex h-16 items-center gap-3 rounded-full bg-secondary pl-5 pr-7 text-on-secondary shadow-[var(--shadow-clinical)] transition hover:brightness-110 active:scale-[0.98]"
                      onClick={startRecording}
                    >
                      <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
                        <svg className="size-6" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                          <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                        </svg>
                      </span>
                      <span className="text-body font-semibold">Grabar</span>
                    </button>
                    <label className="flex h-16 cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-outline-variant bg-surface-low px-6 text-base font-medium text-on-surface-variant transition hover:border-secondary hover:bg-secondary-container/30 hover:text-on-surface">
                      <svg className="size-6 text-on-surface-variant" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      Subir archivo
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>
                )}

                {isRecording && (
                  <div className="flex items-center gap-4 rounded-lg border border-error/30 bg-error-container/40 p-4">
                    <button
                      type="button"
                      className="flex size-16 shrink-0 items-center justify-center rounded-full bg-error text-on-error shadow-[var(--shadow-clinical)] transition hover:brightness-110 active:scale-[0.98]"
                      onClick={stopRecording}
                    >
                      <svg className="size-7" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="6" width="4" height="12" rx="1" />
                        <rect x="14" y="6" width="4" height="12" rx="1" />
                      </svg>
                    </button>
                    <span className="flex items-center gap-2.5 text-body font-semibold text-error">
                      <span className="size-3 animate-pulse rounded-full bg-error" />
                      Grabando… {formatTime(recordingTime)}
                    </span>
                  </div>
                )}

                {audioBlob && (
                  <div className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-low p-4">
                    <audio controls src={audioUrl} className="w-full" />
                    <button
                      type="button"
                      className="h-12 self-start rounded-lg border border-outline-variant bg-surface-lowest px-5 text-base font-semibold text-on-surface-variant transition hover:border-outline hover:text-on-surface"
                      onClick={clearAudio}
                    >
                      Limpiar
                    </button>
                  </div>
                )}
              </div>
            )}

            {inputMode === "text" && (
              <textarea
                className="min-h-44 rounded-lg border border-outline-variant bg-surface-low px-4 py-3.5 text-body leading-relaxed text-on-surface outline-none transition focus:border-secondary focus:bg-surface-lowest focus:ring-4 focus:ring-secondary/15"
                placeholder="Escriba su descripción en español…"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
            )}
          </div>
        </section>

        {/* CTA */}
        <button
          type="button"
          className="flex h-16 w-full items-center justify-center gap-3 rounded-xl bg-secondary px-6 text-body font-semibold text-on-secondary shadow-[var(--shadow-clinical)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-surface-dim disabled:text-on-surface-variant disabled:shadow-none"
          disabled={!canAnalyze() || isLoading}
          onClick={analyze}
        >
          {isLoading ? (
            <>
              <span className="size-5 animate-spin rounded-full border-2 border-on-secondary/40 border-t-on-secondary" />
              Analizando…
            </>
          ) : (
            <>
              Analizar
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="M13 6l6 6-6 6" />
              </svg>
            </>
          )}
        </button>

        {/* Skeleton loading */}
        {isLoading && (
          <section className="rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-[var(--shadow-clinical)]">
            <div className="flex flex-col gap-6">
              <div className="skeleton h-5 w-40" />
              <div className="space-y-2.5">
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-11/12" />
                <div className="skeleton h-4 w-4/5" />
              </div>
              <div className="skeleton h-12 w-64 rounded-lg" />
              <div className="skeleton h-3 w-full rounded-full" />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-24 rounded-lg" />
                ))}
              </div>
              <p className="text-center text-base font-medium text-on-surface-variant">
                Procesando la descripción…
              </p>
            </div>
          </section>
        )}

        {/* Resultados */}
        {result && (
          <section className="animate-rise overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical-lg)]">
            <div className="flex items-center gap-4 border-b border-outline-variant/70 px-6 py-5">
              <StepBadge n={4} done />
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Resultados</p>
                <h2 className="text-title text-on-surface">Informe de la evaluación</h2>
              </div>
            </div>
            <div className="flex flex-col gap-8 p-6">

              {/* Veredicto */}
              <div
                className={
                  isRisk
                    ? "flex items-center gap-4 rounded-lg border border-error/30 bg-error-container/50 p-5"
                    : "flex items-center gap-4 rounded-lg border border-secondary/30 bg-secondary-container/40 p-5"
                }
              >
                <span
                  className={
                    isRisk
                      ? "flex size-12 shrink-0 items-center justify-center rounded-full bg-error text-on-error"
                      : "flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary"
                  }
                >
                  {isRisk ? (
                    <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 9v4" /><path d="M12 17h.01" />
                      <path d="M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                    </svg>
                  ) : (
                    <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </span>
                <div>
                  <p className="text-sm font-medium text-on-surface-variant">Resultado</p>
                  <p className={isRisk ? "text-title text-on-error-container" : "text-title text-on-secondary-container"}>
                    {result.result}
                  </p>
                </div>
              </div>

              {/* Probabilidad */}
              <div>
                <div className="flex items-end justify-between">
                  <p className="text-base font-semibold text-on-surface">Probabilidad</p>
                  <p className="text-display text-primary leading-none">
                    {(result.probability * 100).toFixed(1)}<span className="text-title text-on-surface-variant">%</span>
                  </p>
                </div>
                <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-surface-container">
                  <div
                    className={
                      isRisk
                        ? "h-full rounded-full bg-error transition-all duration-700"
                        : "h-full rounded-full bg-secondary transition-all duration-700"
                    }
                    style={{ width: `${result.probability * 100}%` }}
                  />
                </div>
              </div>

              {result.semantic_probability !== null && (
                <div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-base font-semibold text-on-surface">Análisis Semántico</p>
                      <p className={`text-sm font-medium ${result.semantic_risk ? "text-violet-600" : "text-indigo-600"}`}>
                        {result.semantic_label}
                      </p>
                    </div>
                    <p className={`text-display leading-none ${result.semantic_risk ? "text-violet-600" : "text-indigo-600"}`}>
                      {(result.semantic_probability * 100).toFixed(1)}<span className="text-title text-on-surface-variant">%</span>
                    </p>
                  </div>
                  <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-surface-container">
                    <div
                      className={
                        result.semantic_risk
                          ? "h-full rounded-full bg-violet-500 transition-all duration-700"
                          : "h-full rounded-full bg-indigo-500 transition-all duration-700"
                      }
                      style={{ width: `${result.semantic_probability * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Biomarcadores */}
              <details className="group" open>
                <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-semibold text-on-surface">
                  <svg
                    className="size-5 text-secondary transition group-open:rotate-90"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                  Biomarcadores extraídos
                </summary>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { k: "TTR", v: result.features.ttr, d: "Type-Token Ratio" },
                    { k: "MLU", v: result.features.mlu, d: "Mean Length of Utterance" },
                    { k: "Pausas", v: result.features.pausas, d: "Frecuencia de pausas" },
                    { k: "Densidad", v: result.features.densidad_semantica, d: "Riqueza de contenido" },
                  ].map((m) => (
                    <div key={m.k} className="rounded-lg border border-outline-variant bg-surface-low p-4">
                      <p className="text-sm font-medium text-on-surface-variant">{m.k}</p>
                      <p className="mt-1 text-title text-primary">{m.v.toFixed(4)}</p>
                      <p className="mt-0.5 text-xs text-on-surface-variant">{m.d}</p>
                    </div>
                  ))}
                </div>
                <details className="mt-6 group/explain">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-secondary">
                    <svg
                      className="size-4 transition group-open/explain:rotate-90"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                    ¿Qué significan estos biomarcadores?
                  </summary>
                  <div className="mt-4 space-y-5 text-sm leading-relaxed text-on-surface-variant">
                    <p>
                      Los biomarcadores lingüísticos son indicadores objetivos y medibles de los procesos
                      cognitivos reflejados en la forma en que una persona habla o escribe.
                    </p>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-on-surface">Biomarcadores Demográficos</h4>
                        <ul className="mt-2 space-y-2 pl-4">
                          <li>
                            <span className="font-medium text-primary">Edad:</span> Factor de riesgo crítico.
                            El modelo calibra los demás biomarcadores según la edad, ya que el lenguaje
                            cambia naturalmente con el envejecimiento.
                          </li>
                          <li>
                            <span className="font-medium text-primary">Género:</span> Considera diferencias
                            estadísticas en prevalencia y patrones de expresión verbal documentadas en
                            estudios clínicos.
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-on-surface">Fluidez y Estructura</h4>
                        <ul className="mt-2 space-y-2 pl-4">
                          <li>
                            <span className="font-medium text-primary">MLU (Longitud Media del Enunciado):</span>{" "}
                            Promedio de palabras por frase. Un valor bajo indica discurso fragmentado y
                            dificultad para mantener el hilo de una idea.
                          </li>
                          <li>
                            <span className="font-medium text-primary">Pausas:</span> Vacilaciones y bloqueos
                            al hablar. Un incremento revela dificultad para acceder al léxico (anomia) y
                            velocidad de procesamiento reducida.
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-semibold text-on-surface">Contenido y Riqueza Léxica</h4>
                        <ul className="mt-2 space-y-2 pl-4">
                          <li>
                            <span className="font-medium text-primary">TTR (Relación Tipo-Token):</span>{" "}
                            Mide la diversidad del vocabulario (palabras únicas / total palabras). Un valor
                            bajo indica lenguaje repetitivo y vocabulario reducido.
                          </li>
                          <li>
                            <span className="font-medium text-primary">Densidad Semántica:</span> Proporción
                            de palabras con contenido real (sustantivos, verbos). Valores bajos indican uso
                            excesivo de pronombres y palabras vacías.
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </details>
              </details>
            </div>
          </section>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-error/40 bg-error-container/60 p-4 text-body text-on-error-container">
            <svg className="mt-0.5 size-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
            </svg>
            {error}
          </div>
        )}

      </div>
    </main>
  );
}

function StepBadge({ n, done }: { n: number; done?: boolean }) {
  return (
    <span
      className={
        done
          ? "flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary"
          : "flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary"
      }
    >
      {done ? (
        <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ) : (
        <span className="text-body font-semibold">{n}</span>
      )}
    </span>
  );
}
