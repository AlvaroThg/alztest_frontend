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

  return (
    <main className="min-h-screen bg-stone-100 text-zinc-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">

        <header className="rounded-lg border border-zinc-900 bg-zinc-950 px-6 py-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="CogniScan"
              width={48}
              height={48}
              className="h-12 w-auto"
              priority
            />
            <h1 className="text-2xl font-semibold text-white sm:text-3xl">CogniScan</h1>
          </div>
          <p className="mt-3 text-sm text-zinc-400">Detección de deterioro cognitivo mediante análisis del habla</p>
        </header>

        <section className="rounded-lg border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-4">
            <p className="text-sm font-semibold uppercase text-teal-700">Paso 1</p>
            <h2 className="mt-1 text-xl font-semibold text-zinc-950">Datos demográficos</h2>
          </div>
          <div className="flex flex-wrap gap-6 p-5">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-zinc-700">Edad (0-120)</span>
              <input
                className="w-32 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100"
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
            <fieldset>
              <legend className="text-sm font-semibold text-zinc-700">Género</legend>
              <div className="mt-2 flex gap-6">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
                  <input
                    type="radio"
                    name="genero"
                    checked={generoFem === 0}
                    onChange={() => setGeneroFem(0)}
                    className="accent-teal-700"
                  />
                  Masculino
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
                  <input
                    type="radio"
                    name="genero"
                    checked={generoFem === 1}
                    onChange={() => setGeneroFem(1)}
                    className="accent-teal-700"
                  />
                  Femenino
                </label>
              </div>
            </fieldset>
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-4">
            <p className="text-sm font-semibold uppercase text-teal-700">Paso 2</p>
            <h2 className="mt-1 text-xl font-semibold text-zinc-950">Describa la imagen</h2>
          </div>
          <div className="grid gap-6 p-5 lg:grid-cols-2">
            <div>
              {!imageError ? (
                <img
                  src="/images/cookie-theft.png"
                  alt="Cookie Theft Picture"
                  className="w-full rounded-lg border border-zinc-200"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50">
                  <div className="text-center">
                    <p className="text-lg font-semibold text-zinc-700">Imagen Cookie Theft</p>
                    <p className="text-sm text-zinc-500">La imagen no está disponible</p>
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5">
              <h3 className="text-sm font-semibold uppercase text-teal-700">Preguntas guía</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                <li className="flex items-start gap-2">
                  <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-teal-700" />
                  ¿Qué está pasando en esta imagen?
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-teal-700" />
                  ¿Qué personas ves?
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-teal-700" />
                  ¿Qué está haciendo cada una?
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-teal-700" />
                  ¿Qué objetos puedes identificar?
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 block size-1.5 shrink-0 rounded-full bg-teal-700" />
                  ¿Hay algo inusual sucediendo?
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-4">
            <p className="text-sm font-semibold uppercase text-teal-700">Paso 3</p>
            <h2 className="mt-1 text-xl font-semibold text-zinc-950">Capture su descripción</h2>
          </div>
          <div className="flex flex-col gap-5 p-5">
            <div className="flex gap-2">
              <button
                type="button"
                className={
                  inputMode === "audio"
                    ? "h-11 rounded-md bg-teal-700 px-5 text-sm font-semibold text-white"
                    : "h-11 rounded-md border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
                }
                onClick={() => setInputMode("audio")}
              >
                Grabar audio
              </button>
              <button
                type="button"
                className={
                  inputMode === "text"
                    ? "h-11 rounded-md bg-teal-700 px-5 text-sm font-semibold text-white"
                    : "h-11 rounded-md border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
                }
                onClick={() => setInputMode("text")}
              >
                Escribir texto
              </button>
            </div>

            {inputMode === "audio" && (
              <div className="space-y-4">
                {!audioBlob && !isRecording && (
                  <div className="flex flex-wrap gap-4">
                    <button
                      type="button"
                      className="flex size-16 items-center justify-center rounded-full bg-teal-700 text-white shadow-lg transition hover:bg-teal-800"
                      onClick={startRecording}
                    >
                      <svg className="size-7" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                      </svg>
                    </button>
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50 px-6 py-3 text-sm font-medium text-zinc-600 transition hover:border-teal-500 hover:bg-teal-50">
                      <svg className="size-5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      className="flex size-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition hover:bg-red-700"
                      onClick={stopRecording}
                    >
                      <svg className="size-7" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="6" width="4" height="12" rx="1" />
                        <rect x="14" y="6" width="4" height="12" rx="1" />
                      </svg>
                    </button>
                    <span className="text-lg font-semibold text-red-600">
                      Grabando... {formatTime(recordingTime)}
                    </span>
                  </div>
                )}

                {audioBlob && (
                  <div className="flex flex-col gap-3">
                    <audio controls src={audioUrl} className="w-full" />
                    <button
                      type="button"
                      className="h-9 self-start rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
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
                className="min-h-36 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm leading-6 text-zinc-950 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100"
                placeholder="Escriba su descripción en español..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
            )}
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <button
            type="button"
            className="h-11 w-full rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
            disabled={!canAnalyze() || isLoading}
            onClick={analyze}
          >
            {isLoading ? "Analizando..." : "Analizar"}
          </button>
        </section>

        {isLoading && (
          <section className="rounded-lg border border-zinc-200 bg-white p-10 shadow-sm">
            <div className="flex flex-col items-center gap-3">
              <div className="size-8 animate-spin rounded-full border-4 border-zinc-200 border-t-teal-700" />
              <p className="text-sm font-medium text-zinc-500">Procesando la descripción...</p>
            </div>
          </section>
        )}

        {result && (
          <section className="rounded-lg border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-200 px-5 py-4">
              <p className="text-sm font-semibold uppercase text-teal-700">Paso 5</p>
              <h2 className="mt-1 text-xl font-semibold text-zinc-950">Resultados</h2>
            </div>
            <div className="flex flex-col gap-6 p-5">

              {result.text_en && (
                <div>
                  <p className="text-sm font-semibold text-zinc-700">Transcripción (inglés)</p>
                  <div className="mt-2 rounded-md border border-zinc-200 bg-zinc-50 p-4">
                    <p className="text-sm leading-6 text-zinc-800">{result.text_en}</p>
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm font-semibold text-zinc-700">Resultado</p>
                <div
                  className={
                    result.result === "Riesgo de Deterioro Cognitivo"
                      ? "mt-2 inline-block rounded-md border border-red-200 bg-red-50 px-3 py-1 text-lg font-semibold text-red-700"
                      : "mt-2 inline-block rounded-md border border-teal-200 bg-teal-50 px-3 py-1 text-lg font-semibold text-teal-700"
                  }
                >
                  {result.result}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-zinc-700">Probabilidad</p>
                <p className="mt-1 text-3xl font-semibold text-zinc-950">
                  {(result.probability * 100).toFixed(1)}%
                </p>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={
                      result.result === "Riesgo de Deterioro Cognitivo"
                        ? "h-full rounded-full bg-red-500 transition-all"
                        : "h-full rounded-full bg-teal-700 transition-all"
                    }
                    style={{ width: `${result.probability * 100}%` }}
                  />
                </div>
              </div>

              <details className="group">
                <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-zinc-700">
                  <svg
                    className="size-4 transition group-open:rotate-90"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                  Biomarcadores extraídos
                </summary>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-xs font-medium text-zinc-500">TTR</p>
                    <p className="text-lg font-semibold text-zinc-900">
                      {result.features.ttr.toFixed(4)}
                    </p>
                    <p className="text-xs text-zinc-400">Type-Token Ratio</p>
                  </div>
                  <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-xs font-medium text-zinc-500">MLU</p>
                    <p className="text-lg font-semibold text-zinc-900">
                      {result.features.mlu.toFixed(4)}
                    </p>
                    <p className="text-xs text-zinc-400">Mean Length of Utterance</p>
                  </div>
                  <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-xs font-medium text-zinc-500">Pausas</p>
                    <p className="text-lg font-semibold text-zinc-900">
                      {result.features.pausas.toFixed(4)}
                    </p>
                    <p className="text-xs text-zinc-400">Frecuencia de pausas</p>
                  </div>
                  <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-xs font-medium text-zinc-500">Densidad semántica</p>
                    <p className="text-lg font-semibold text-zinc-900">
                      {result.features.densidad_semantica.toFixed(4)}
                    </p>
                    <p className="text-xs text-zinc-400">Riqueza de contenido</p>
                  </div>
                </div>
              </details>
            </div>
          </section>
        )}

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

      </div>
    </main>
  );
}
