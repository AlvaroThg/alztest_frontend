import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Privacy } from "@/components/landing/Privacy";
import { ReportOffer } from "@/components/landing/ReportOffer";
import { TrafficLights } from "@/components/landing/TrafficLights";
import { WhyNow } from "@/components/landing/WhyNow";

// Página de inicio. Orden pensado como un recorrido:
// promesa → por qué ahora → cómo funciona → qué recibís → informe → confianza → dudas → acción.
export default function HomePage() {
  return (
    <>
      <Hero />
      <WhyNow />
      <HowItWorks />
      <TrafficLights />
      <ReportOffer />
      <Privacy />
      <Faq />
      <FinalCta />
    </>
  );
}
