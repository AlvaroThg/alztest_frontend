import { NextRequest, NextResponse } from "next/server";

// Puente entre el navegador y la API de alztest.
//
// Un solo archivo con una lista de rutas permitidas: si la API suma una ruta,
// se agrega acá. Nada fuera de la lista llega a la API.

const API_URL = process.env.ALZTEST_API_URL ?? "http://localhost:8988";

type Method = "GET" | "POST" | "PUT" | "DELETE";

// Un id de prueba es un UUID: solo letras, números y guiones.
const ID = "[0-9a-fA-F-]{36}";

const ALLOWED_ROUTES: { pattern: RegExp; method: Method }[] = [
  { pattern: /^screenings\/audio$/, method: "POST" },
  { pattern: /^screenings\/text$/, method: "POST" },
  { pattern: /^auth\/login$/, method: "POST" },
  { pattern: /^admin\/summary$/, method: "GET" },
  { pattern: /^admin\/screenings$/, method: "GET" },
  { pattern: new RegExp(`^admin/screenings/${ID}$`), method: "GET" },
  { pattern: new RegExp(`^admin/screenings/${ID}$`), method: "DELETE" },
  { pattern: new RegExp(`^admin/screenings/${ID}/label$`), method: "PUT" },
  { pattern: /^admin\/export\/dataset\.csv$/, method: "GET" },
  { pattern: /^admin\/model$/, method: "GET" },
];

// La transcripción puede tardar: se espera hasta 2 minutos.
const TIMEOUT_MS = 120_000;

type RouteParams = { params: Promise<{ path: string[] }> };

function isAllowed(route: string, method: string) {
  return ALLOWED_ROUTES.some((allowed) => allowed.method === method && allowed.pattern.test(route));
}

async function forward(request: NextRequest, { params }: RouteParams) {
  const route = (await params).path.join("/");

  if (!isAllowed(route, request.method)) {
    return NextResponse.json({ detail: "Ruta no disponible." }, { status: 404 });
  }

  const target = new URL(`${API_URL}/${route}`);
  request.nextUrl.searchParams.forEach((value, key) => target.searchParams.set(key, value));

  const headers = new Headers({ "Content-Type": "application/json" });
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);

  const hasBody = request.method === "POST" || request.method === "PUT";

  try {
    const response = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.text() : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });

    if (response.status === 204) return new NextResponse(null, { status: 204 });

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("text/csv")) {
      // Archivos para descargar (el dataset del panel): pasan tal cual.
      return new NextResponse(await response.text(), {
        status: response.status,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": response.headers.get("content-disposition") ?? "attachment",
        },
      });
    }

    const body = contentType.includes("application/json")
      ? await response.json()
      : { detail: "La API respondió algo inesperado." };
    return NextResponse.json(body, { status: response.status });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      {
        detail: timedOut
          ? "El análisis está tardando más de lo normal. Prueba de nuevo en un momento."
          : "No pudimos conectar con alztest. Prueba de nuevo en un momento.",
      },
      { status: timedOut ? 504 : 502 },
    );
  }
}

export { forward as DELETE, forward as GET, forward as POST, forward as PUT };
