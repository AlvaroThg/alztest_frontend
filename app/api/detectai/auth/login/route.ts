import { NextRequest, NextResponse } from "next/server";

const detectaiApiUrl =
  process.env.DETECTAI_API_URL ?? "http://localhost:8988";

export async function POST(request: NextRequest) {
  const payload = await request.json();

  try {
    const response = await fetch(`${detectaiApiUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const contentType = response.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : { detail: await response.text() };

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    return NextResponse.json(
      {
        detail:
          error instanceof Error
            ? error.message
            : "No se pudo conectar con el backend.",
      },
      { status: 502 },
    );
  }
}
