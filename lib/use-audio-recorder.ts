"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Graba audio con el micrófono del navegador.
//
// Devuelve el estado ("idle", "recording", "recorded"), los segundos
// grabados y la grabación lista para escuchar o enviar. Toda la parte
// delicada del navegador (permisos, formatos, temporizador) queda acá
// adentro, y los componentes solo llaman a start(), stop() y reset().

export type RecorderStatus = "idle" | "recording" | "recorded";

export type Recording = {
  blob: Blob;
  url: string; // para el reproductor <audio>
  format: string; // "webm" o "mp4", lo que la API necesita saber
};

// Si la persona se olvida de parar, cortamos a los 3 minutos.
export const MAX_RECORDING_SECONDS = 180;

// Chrome y Firefox graban webm; Safari graba mp4.
const PREFERRED_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

function pickSupportedType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return PREFERRED_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
}

function formatFromType(mimeType: string): string {
  return mimeType.includes("mp4") ? "mp4" : "webm";
}

export function useAudioRecorder() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState<Recording | null>(null);
  const [error, setError] = useState("");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const stop = useCallback(() => {
    stopTimer();
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  const start = useCallback(async () => {
    setError("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("No pudimos usar el micrófono. Revisa que el navegador tenga permiso, o escribe tu descripción.");
      return;
    }

    const mimeType = pickSupportedType();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop()); // apaga la luz del micrófono
      const type = recorder.mimeType || mimeType || "audio/webm";
      const blob = new Blob(chunks, { type });
      setRecording({ blob, url: URL.createObjectURL(blob), format: formatFromType(type) });
      setStatus("recorded");
    };

    recorderRef.current = recorder;
    recorder.start();
    setSeconds(0);
    setStatus("recording");
    timerRef.current = setInterval(() => setSeconds((value) => value + 1), 1000);
  }, []);

  const reset = useCallback(() => {
    stop();
    setRecording((previous) => {
      if (previous) URL.revokeObjectURL(previous.url);
      return null;
    });
    setSeconds(0);
    setStatus("idle");
  }, [stop]);

  /** Usa un archivo de audio en lugar de grabar. */
  const loadFile = useCallback((file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "webm";
    setRecording({ blob: file, url: URL.createObjectURL(file), format: extension });
    setStatus("recorded");
  }, []);

  // Corte automático al llegar al máximo.
  useEffect(() => {
    if (status === "recording" && seconds >= MAX_RECORDING_SECONDS) stop();
  }, [seconds, status, stop]);

  // Si la persona sale de la página grabando, se apaga el micrófono.
  useEffect(() => () => stop(), [stop]);

  return { status, seconds, recording, error, start, stop, reset, loadFile };
}

/** Convierte la grabación a base64, el formato que espera la API. */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
