import { NextRequest, NextResponse } from "next/server";

const detectaiApiUrl =
  process.env.DETECTAI_API_URL ?? "http://localhost:8988";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization") ?? "";

  try {
    const response = await fetch(`${detectaiApiUrl}/admin/stats/model-info`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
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
