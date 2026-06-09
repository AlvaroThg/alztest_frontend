import Image from "next/image";
import Link from "next/link";

const biomarcadores = [
  { k: "TTR", d: "Type-Token Ratio — diversidad léxica del discurso" },
  { k: "MLU", d: "Mean Length of Utterance — longitud media del enunciado" },
  { k: "Pausas", d: "Frecuencia de pausas y disfluencias en el habla" },
  { k: "Densidad semántica", d: "Riqueza de contenido informativo" },
];

const pasos = [
  {
    n: 1,
    t: "Describir la imagen",
    d: "El paciente observa la lámina «Cookie Theft» y describe en voz alta lo que sucede.",
  },
  {
    n: 2,
    t: "Análisis del lenguaje",
    d: "El sistema transcribe el habla y extrae biomarcadores lingüísticos validados.",
  },
  {
    n: 3,
    t: "Estimación de riesgo",
    d: "Se calcula una probabilidad de riesgo de deterioro cognitivo como apoyo a la evaluación clínica.",
  },
];

const publico = [
  {
    t: "Profesionales de la salud",
    d: "Neurólogos, geriatras, neuropsicólogos y fonoaudiólogos en consultorio.",
  },
  {
    t: "Centros y servicios",
    d: "Atención primaria, residencias geriátricas e investigación clínica.",
  },
  {
    t: "Pacientes en evaluación",
    d: "Adultos mayores (60+) con sospecha de deterioro cognitivo leve o en seguimiento longitudinal.",
  },
];

export default function Landing() {
  return (
    <main className="mx-auto w-full max-w-[1000px] px-6 py-12 lg:px-8 lg:py-16">
      <div className="flex flex-col gap-16">

        {/* Hero */}
        <section className="flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt="CogniScan"
            width={96}
            height={96}
            className="h-24 w-auto"
            priority
          />
          <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-secondary-container px-4 py-1.5 text-sm font-semibold text-on-secondary-container">
            <span className="size-2 rounded-full bg-secondary" />
            Screening cognitivo asistido
          </span>
          <h1 className="mt-6 max-w-2xl text-display text-primary">
            Detección temprana del deterioro cognitivo
          </h1>
          <p className="mt-5 max-w-xl text-body-lg text-on-surface-variant">
            Una herramienta de apoyo clínico que analiza el habla del paciente
            para identificar señales tempranas de deterioro cognitivo, con calma
            y sin sobresaltos.
          </p>
          <Link
            href="/test"
            className="mt-9 flex h-16 items-center justify-center gap-3 rounded-xl bg-secondary px-9 text-body font-semibold text-on-secondary shadow-[var(--shadow-clinical)] transition hover:brightness-110 active:scale-[0.99]"
          >
            Iniciar evaluación
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </Link>
          <p className="mt-4 text-sm text-on-surface-variant">
            Uso profesional · No constituye un diagnóstico
          </p>
        </section>

        {/* Qué es */}
        <section className="rounded-xl border border-outline-variant bg-surface-lowest p-8 shadow-[var(--shadow-clinical)] lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Qué es</p>
          <h2 className="mt-2 text-headline text-on-surface">Análisis del habla como biomarcador</h2>
          <p className="mt-5 max-w-3xl text-body-lg text-on-surface-variant">
            El paciente describe la lámina «Cookie Theft», una prueba clínica
            estándar del <span className="font-medium text-on-surface">Boston Diagnostic Aphasia Examination</span>.
            CogniScan analiza biomarcadores del lenguaje para estimar el riesgo
            de deterioro cognitivo, ofreciendo un dato objetivo y reproducible
            como apoyo a la evaluación del profesional.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {biomarcadores.map((b) => (
              <div key={b.k} className="rounded-lg border border-outline-variant bg-surface-low p-5">
                <p className="text-title text-primary">{b.k}</p>
                <p className="mt-1 text-body text-on-surface-variant">{b.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cómo funciona */}
        <section>
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Cómo funciona</p>
            <h2 className="mt-2 text-headline text-on-surface">Tres pasos, una sesión</h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {pasos.map((p) => (
              <div key={p.n} className="flex flex-col rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-[var(--shadow-clinical)]">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary text-body font-semibold text-on-primary">
                  {p.n}
                </span>
                <h3 className="mt-5 text-title text-on-surface">{p.t}</h3>
                <p className="mt-2 text-body text-on-surface-variant">{p.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Público objetivo */}
        <section className="rounded-xl border border-outline-variant bg-surface-lowest p-8 shadow-[var(--shadow-clinical)] lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Para quién es</p>
          <h2 className="mt-2 text-headline text-on-surface">Una herramienta para el profesional</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {publico.map((p) => (
              <div key={p.t}>
                <div className="flex size-11 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container">
                  <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  </svg>
                </div>
                <h3 className="mt-4 text-title text-on-surface">{p.t}</h3>
                <p className="mt-2 text-body text-on-surface-variant">{p.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Importante / disclaimer */}
        <section className="rounded-xl border border-tertiary-container bg-tertiary-container/30 p-8 lg:p-10">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tertiary-container text-on-tertiary-container">
              <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
              </svg>
            </span>
            <div>
              <h2 className="text-title text-on-surface">Importante</h2>
              <ul className="mt-4 space-y-3 text-body text-on-surface-variant">
                <li className="flex items-start gap-3">
                  <span className="mt-2.5 block size-1.5 shrink-0 rounded-full bg-on-surface-variant" />
                  No es una herramienta de autodiagnóstico.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2.5 block size-1.5 shrink-0 rounded-full bg-on-surface-variant" />
                  No reemplaza una evaluación clínica completa.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2.5 block size-1.5 shrink-0 rounded-full bg-on-surface-variant" />
                  No es un producto de consumo masivo; su uso es profesional.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="flex flex-col items-center rounded-xl border border-outline-variant bg-primary px-8 py-12 text-center">
          <h2 className="max-w-xl text-headline text-on-primary">
            ¿Listo para comenzar la evaluación?
          </h2>
          <p className="mt-3 max-w-md text-body text-on-primary-container">
            La sesión toma pocos minutos y se realiza en un único formulario guiado.
          </p>
          <Link
            href="/test"
            className="mt-8 flex h-16 items-center justify-center gap-3 rounded-xl bg-secondary px-9 text-body font-semibold text-on-secondary shadow-[var(--shadow-clinical)] transition hover:brightness-110 active:scale-[0.99]"
          >
            Iniciar evaluación
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </Link>
        </section>

      </div>
    </main>
  );
}
