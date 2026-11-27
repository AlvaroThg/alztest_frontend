import type { Metadata } from "next";
import { connection } from "next/server";

import { ScreeningFlow } from "@/components/screening/ScreeningFlow";

export const metadata: Metadata = {
  title: "Hacer la prueba",
  description: "Describí una imagen durante 90 segundos y recibí tu semáforo gratis.",
};

export default async function ScreeningPage() {
  // Leer la variable al momento del pedido (no al construir la imagen):
  // así el número de WhatsApp se cambia en Dokploy sin volver a compilar.
  await connection();
  const whatsappNumber = process.env.WHATSAPP_NUMBER ?? "";

  return <ScreeningFlow whatsappNumber={whatsappNumber} />;
}
