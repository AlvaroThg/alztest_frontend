import { NextRequest, NextResponse } from "next/server";

const apiUrl =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);

  try {
    const response = await fetch(`${apiUrl}/predict/emotion`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : { detail: await response.text() };

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    const message =
      error instanceof Error && error.name === "AbortError"
        ? "El analisis tardo mas de 120 segundos. El modelo puede seguir cargando en el backend; intenta de nuevo."
        : error instanceof Error
          ? error.message
          : "No se pudo conectar con el backend.";

    return NextResponse.json(
      {
        detail: message,
      },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
