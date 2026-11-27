import { NextRequest, NextResponse } from "next/server";

// Puente entre el navegador y la API de alztest.
//
// Antes había 8 archivos casi iguales (uno por ruta). Ahora hay uno solo con
// una lista de rutas permitidas: si la API suma una ruta, se agrega acá.
// Nada fuera de la lista llega a la API.

const API_URL = process.env.ALZTEST_API_URL ?? "http://localhost:8988";

const ALLOWED_ROUTES: Record<string, "GET" | "POST"> = {
  "screenings/audio": "POST",
  "screenings/text": "POST",
  "auth/login": "POST",
  "admin/summary": "GET",
  "admin/screenings": "GET",
  "admin/model": "GET",
};

// La transcripción puede tardar: se espera hasta 2 minutos.
const TIMEOUT_MS = 120_000;

type RouteParams = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, { params }: RouteParams) {
  const route = (await params).path.join("/");

  if (ALLOWED_ROUTES[route] !== request.method) {
    return NextResponse.json({ detail: "Ruta no disponible." }, { status: 404 });
  }

  const target = new URL(`${API_URL}/${route}`);
  request.nextUrl.searchParams.forEach((value, key) => target.searchParams.set(key, value));

  const headers = new Headers({ "Content-Type": "application/json" });
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);

  try {
    const response = await fetch(target, {
      method: request.method,
      headers,
      body: request.method === "POST" ? await request.text() : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    const isJson = (response.headers.get("content-type") ?? "").includes("application/json");
    const body = isJson ? await response.json() : { detail: "La API respondió algo inesperado." };
    return NextResponse.json(body, { status: response.status });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      {
        detail: timedOut
          ? "El análisis está tardando más de lo normal. Probá de nuevo en un momento."
          : "No pudimos conectar con alztest. Probá de nuevo en un momento.",
      },
      { status: timedOut ? 504 : 502 },
    );
  }
}

export { forward as GET, forward as POST };
