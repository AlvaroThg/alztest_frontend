// Cómo habla la web con la API de alztest.
//
// El navegador nunca llama a la API directamente: llama a /api/alztest/...,
// que es un "puente" en el propio servidor de Next (app/api/alztest).
// Así la dirección real de la API queda oculta y no hace falta configurar CORS.

export type RiskLevel = "green" | "amber" | "red";
export type Sex = "female" | "male";

export type SignalGroup = {
  key: "vocabulary" | "fluency" | "content";
  label: string;
  description: string;
  needs_attention: boolean;
};

export type ScreeningResult = {
  screening_id: string;
  risk_level: RiskLevel;
  probability: number;
  signal_groups: SignalGroup[];
  features: Record<string, number>;
  word_count: number;
  model_version: string;
  model_is_demo: boolean;
};

export type Person = {
  age: number;
  sex: Sex;
  /** La persona aceptó que se guarde el texto de su descripción (el audio nunca se guarda). */
  allow_text_storage: boolean;
};

const BRIDGE = "/api/alztest";

/** Error con un mensaje listo para mostrarle a la persona. */
export class FriendlyError extends Error {
  constructor(
    message: string,
    /** Código HTTP; sin código = no hubo conexión. */
    readonly status?: number,
  ) {
    super(message);
  }

  /** Vale la pena reintentar lo mismo: falló la conexión o el servidor, no el contenido. */
  get isTemporary() {
    return this.status === undefined || this.status >= 500;
  }
}

async function sendJson<T>(method: "POST" | "PUT", path: string, body: unknown, headers: HeadersInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BRIDGE}${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
  } catch {
    throw new FriendlyError("No pudimos conectarnos. Revisa tu internet y prueba de nuevo.");
  }
  return readResponse<T>(response);
}

function postJson<T>(path: string, body: unknown, headers: HeadersInit = {}): Promise<T> {
  return sendJson<T>("POST", path, body, headers);
}

export function putJson<T>(path: string, body: unknown, headers: HeadersInit = {}): Promise<T> {
  return sendJson<T>("PUT", path, body, headers);
}

export async function getJson<T>(path: string, headers: HeadersInit = {}): Promise<T> {
  const response = await fetch(`${BRIDGE}${path}`, { headers });
  return readResponse<T>(response);
}

export async function deleteRequest(path: string, headers: HeadersInit = {}): Promise<void> {
  const response = await fetch(`${BRIDGE}${path}`, { method: "DELETE", headers });
  if (!response.ok) await readResponse(response);
}

/** Descarga un archivo (por ejemplo, el CSV del panel) y lo guarda en la computadora. */
export async function downloadFile(path: string, filename: string, headers: HeadersInit = {}): Promise<void> {
  const response = await fetch(`${BRIDGE}${path}`, { headers });
  if (!response.ok) await readResponse(response);
  const url = URL.createObjectURL(await response.blob());
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

async function readResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    // La API ya devuelve mensajes en lenguaje simple en "detail".
    const detail = typeof body?.detail === "string" ? body.detail : null;
    throw new FriendlyError(detail ?? "Algo no salió bien. Prueba de nuevo en un momento.", response.status);
  }
  return body as T;
}

export function screenAudio(person: Person, audioBase64: string, audioFormat: string) {
  return postJson<ScreeningResult>("/screenings/audio", {
    ...person,
    audio_base64: audioBase64,
    audio_format: audioFormat,
  });
}

export function screenText(person: Person, text: string) {
  return postJson<ScreeningResult>("/screenings/text", { ...person, text });
}

export function login(username: string, password: string) {
  return postJson<{ access_token: string }>("/auth/login", { username, password });
}
