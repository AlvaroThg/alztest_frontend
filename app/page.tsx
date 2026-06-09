"use client";

import { useState } from "react";

type PatientData = Record<string, number>;

type PredictionResponse = {
  prediction: number;
  result: string;
  probability: number;
};

type EmotionPredictionResponse = {
  texto: string;
  emocion_predicha: string;
  probabilidades: [string, number][];
  traduccion_en?: string | null;
  emociones_detectadas?: [string, number][] | null;
  top_5?: [string, number][] | null;
};

type FieldOption = {
  label: string;
  value: number;
};

const defaultPatient: PatientData = {
  Age: 75,
  Gender: 1,
  Ethnicity: 0,
  EducationLevel: 2,
  BMI: 25.5,
  Smoking: 0,
  AlcoholConsumption: 5.0,
  PhysicalActivity: 7.2,
  DietQuality: 6.0,
  SleepQuality: 8.0,
  FamilyHistoryAlzheimers: 1,
  CardiovascularDisease: 0,
  Diabetes: 0,
  Depression: 0,
  HeadInjury: 0,
  Hypertension: 1,
  SystolicBP: 130,
  DiastolicBP: 85,
  CholesterolTotal: 200.0,
  CholesterolLDL: 110.0,
  CholesterolHDL: 50.0,
  CholesterolTriglycerides: 150.0,
  MMSE: 22.0,
  FunctionalAssessment: 4.5,
  MemoryComplaints: 1,
  BehavioralProblems: 0,
  ADL: 6.0,
  Confusion: 0,
  Disorientation: 0,
  PersonalityChanges: 0,
  DifficultyCompletingTasks: 1,
  Forgetfulness: 1,
};

const patientFields = Object.keys(defaultPatient);

const fieldLabels: Record<string, string> = {
  Age: "Edad",
  Gender: "Genero",
  Ethnicity: "Etnia",
  EducationLevel: "Nivel educativo",
  BMI: "Indice de masa corporal",
  Smoking: "Fumador",
  AlcoholConsumption: "Consumo de alcohol",
  PhysicalActivity: "Actividad fisica",
  DietQuality: "Calidad de dieta",
  SleepQuality: "Calidad de sueño",
  FamilyHistoryAlzheimers: "Historial familiar de Alzheimer",
  CardiovascularDisease: "Enfermedad cardiovascular",
  Diabetes: "Diabetes",
  Depression: "Depresion",
  HeadInjury: "Lesion en la cabeza",
  Hypertension: "Hipertension",
  SystolicBP: "Presion sistolica",
  DiastolicBP: "Presion diastolica",
  CholesterolTotal: "Colesterol total",
  CholesterolLDL: "Colesterol LDL",
  CholesterolHDL: "Colesterol HDL",
  CholesterolTriglycerides: "Trigliceridos",
  MMSE: "MMSE",
  FunctionalAssessment: "Evaluacion funcional",
  MemoryComplaints: "Quejas de memoria",
  BehavioralProblems: "Problemas de conducta",
  ADL: "Actividades de la vida diaria",
  Confusion: "Confusion",
  Disorientation: "Desorientacion",
  PersonalityChanges: "Cambios de personalidad",
  DifficultyCompletingTasks: "Dificultad para completar tareas",
  Forgetfulness: "Olvidos frecuentes",
};

const yesNoOptions: FieldOption[] = [
  { label: "No", value: 0 },
  { label: "Si", value: 1 },
];

const fieldOptions: Record<string, FieldOption[]> = {
  Gender: [
    { label: "Masculino", value: 0 },
    { label: "Femenino", value: 1 },
  ],
  Ethnicity: [
    { label: "Caucasico", value: 0 },
    { label: "Afroamericano", value: 1 },
    { label: "Asiatico", value: 2 },
    { label: "Otro", value: 3 },
  ],
  EducationLevel: [
    { label: "Ninguno", value: 0 },
    { label: "Secundaria", value: 1 },
    { label: "Licenciatura", value: 2 },
    { label: "Superior", value: 3 },
  ],
  Smoking: yesNoOptions,
  FamilyHistoryAlzheimers: yesNoOptions,
  CardiovascularDisease: yesNoOptions,
  Diabetes: yesNoOptions,
  Depression: yesNoOptions,
  HeadInjury: yesNoOptions,
  Hypertension: yesNoOptions,
  MemoryComplaints: yesNoOptions,
  BehavioralProblems: yesNoOptions,
  Confusion: yesNoOptions,
  Disorientation: yesNoOptions,
  PersonalityChanges: yesNoOptions,
  DifficultyCompletingTasks: yesNoOptions,
  Forgetfulness: yesNoOptions,
};

const fieldDescriptions: Record<string, string> = {
  Age: "Edad del paciente. Rango del dataset: 60 a 90 años.",
  Gender: "Genero del paciente: masculino o femenino.",
  Ethnicity: "Grupo etnico codificado por el dataset.",
  EducationLevel: "Nivel educativo alcanzado por el paciente.",
  BMI: "Relacion entre peso y estatura usada para estimar estado nutricional. Rango: 15 a 40.",
  Smoking: "Indica si el paciente fuma.",
  AlcoholConsumption: "Unidades de alcohol consumidas por semana. Rango: 0 a 20.",
  PhysicalActivity: "Horas de actividad fisica por semana. Rango: 0 a 10.",
  DietQuality: "Puntaje de calidad de dieta. Rango: 0 a 10.",
  SleepQuality: "Puntaje de calidad del sueño. Rango: 4 a 10.",
  FamilyHistoryAlzheimers: "Indica si hay antecedentes familiares de Alzheimer.",
  CardiovascularDisease: "Indica presencia de enfermedad cardiovascular.",
  Diabetes: "Indica presencia de diabetes.",
  Depression: "Indica presencia de depresion.",
  HeadInjury: "Indica historial de lesion en la cabeza.",
  Hypertension: "Indica presencia de hipertension.",
  SystolicBP: "Presion arterial cuando el corazon se contrae. Rango: 90 a 180 mmHg.",
  DiastolicBP: "Presion arterial cuando el corazon esta en reposo. Rango: 60 a 120 mmHg.",
  CholesterolTotal: "Cantidad total de colesterol en sangre. Rango: 150 a 300 mg/dL.",
  CholesterolLDL: "Colesterol LDL, conocido como colesterol malo. Rango: 50 a 200 mg/dL.",
  CholesterolHDL: "Colesterol HDL, conocido como colesterol bueno. Rango: 20 a 100 mg/dL.",
  CholesterolTriglycerides: "Nivel de trigliceridos, grasas presentes en la sangre. Rango: 50 a 400 mg/dL.",
  MMSE: "Mini-Mental State Examination; prueba cognitiva de 0 a 30, donde menor puntaje indica mayor deterioro.",
  FunctionalAssessment: "Evaluacion funcional de 0 a 10; menor puntaje indica mayor dificultad.",
  ADL: "Actividades de la vida diaria; mide autonomia en tareas cotidianas de 0 a 10.",
  MemoryComplaints: "Indica si el paciente reporta problemas de memoria.",
  BehavioralProblems: "Indica presencia de problemas de conducta.",
  Confusion: "Indica presencia de episodios de confusion.",
  Disorientation: "Indica dificultad para ubicarse en tiempo, lugar o situacion.",
  PersonalityChanges: "Indica cambios relevantes en la personalidad.",
  DifficultyCompletingTasks: "Indica dificultad para terminar tareas habituales.",
  Forgetfulness: "Indica olvidos frecuentes.",
};

export default function Home() {
  const [patient, setPatient] = useState<PatientData>(defaultPatient);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emotionText, setEmotionText] = useState(
    "Estoy muy feliz porque hoy obtuve los mejores resultados de mi vida",
  );
  const [emotionPrediction, setEmotionPrediction] =
    useState<EmotionPredictionResponse | null>(null);
  const [emotionError, setEmotionError] = useState("");
  const [isEmotionLoading, setIsEmotionLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const completedQuestions = patientFields.filter(
    (field) => patient[field] !== undefined && !Number.isNaN(patient[field]),
  ).length;
  const completion = Math.round((completedQuestions / patientFields.length) * 100);
  const currentField = patientFields[currentQuestion];
  const currentOptions = fieldOptions[currentField];

  const updatePatientField = (field: string, value: string) => {
    setPatient((current) => ({
      ...current,
      [field]: Number(value),
    }));
  };

  const submitPrediction = async () => {
    setIsLoading(true);
    setError("");
    setPrediction(null);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(patient),
      });

      if (!response.ok) {
        throw new Error("No se pudo obtener el diagnostico.");
      }

      const data = (await response.json()) as PredictionResponse;
      setPrediction(data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error inesperado al consultar el backend.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const submitEmotionPrediction = async () => {
    setIsEmotionLoading(true);
    setEmotionError("");
    setEmotionPrediction(null);

    try {
      const response = await fetch("/api/predict/emotion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: emotionText }),
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => null)) as {
          detail?: string;
        } | null;

        throw new Error(errorData?.detail ?? "No se pudo obtener la emocion.");
      }

      const data = (await response.json()) as EmotionPredictionResponse;
      setEmotionPrediction(data);
    } catch (requestError) {
      setEmotionError(
        requestError instanceof Error
          ? requestError.message
          : "Error inesperado al consultar el backend.",
      );
    } finally {
      setIsEmotionLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-stone-100 text-zinc-950">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-lg border border-zinc-900 bg-zinc-950 p-5 text-white shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-amber-300">
                CogniScan Test
              </p>
              <h1 className="mt-1 text-3xl font-semibold text-white">
                Evaluacion guiada del paciente
              </h1>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center sm:min-w-96">
              <div className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2">
                <p className="text-xs font-medium uppercase text-zinc-400">
                  Pregunta
                </p>
                <p className="text-xl font-semibold text-white">
                  {currentQuestion + 1}/{patientFields.length}
                </p>
              </div>
              <div className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2">
                <p className="text-xs font-medium uppercase text-zinc-400">
                  Completado
                </p>
                <p className="text-xl font-semibold text-white">
                  {completion}%
                </p>
              </div>
              <div className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2">
                <p className="text-xs font-medium uppercase text-zinc-400">
                  Estado
                </p>
                <p className="text-xl font-semibold text-amber-300">Activo</p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-200 bg-amber-50 px-5 py-4">
              <p className="text-sm font-semibold uppercase text-amber-700">
                Seccion A · Pregunta {currentQuestion + 1}
              </p>
              <h2 className="mt-1 text-xl font-semibold text-zinc-950">
                {fieldLabels[currentField] ?? currentField}
              </h2>
            </div>

            <div className="p-5">
              <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5">
                <p className="text-sm font-medium uppercase text-zinc-500">
                  Enunciado
                </p>
                <p className="mt-2 text-lg leading-8 text-zinc-900">
                  {fieldDescriptions[currentField] ?? "Valor usado por el modelo."}
                </p>
              </div>

              <div className="mt-6">
                {currentOptions ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {currentOptions.map((option) => {
                      const isSelected = patient[currentField] === option.value;

                      return (
                        <button
                          key={option.value}
                          className={
                            isSelected
                              ? "min-h-16 rounded-lg border-2 border-teal-700 bg-teal-50 px-4 py-3 text-left text-sm font-semibold text-teal-950 shadow-sm"
                              : "min-h-16 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-left text-sm font-semibold text-zinc-800 transition hover:border-teal-500 hover:bg-teal-50"
                          }
                          type="button"
                          onClick={() =>
                            updatePatientField(currentField, String(option.value))
                          }
                        >
                          <span className="block text-xs uppercase text-zinc-500">
                            Opcion {option.value}
                          </span>
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <label className="flex flex-col gap-2">
                    <span className="text-sm font-semibold text-zinc-700">
                      Respuesta numerica
                    </span>
                    <input
                      className="h-16 rounded-lg border border-zinc-300 bg-white px-4 text-2xl font-semibold text-zinc-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                      type="number"
                      step="any"
                      value={patient[currentField]}
                      onChange={(event) =>
                        updatePatientField(currentField, event.target.value)
                      }
                    />
                  </label>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-zinc-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  className="h-11 rounded-md border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:text-zinc-400"
                  type="button"
                  onClick={() =>
                    setCurrentQuestion((question) => Math.max(question - 1, 0))
                  }
                  disabled={currentQuestion === 0}
                >
                  Anterior
                </button>

                <div className="flex items-center gap-1">
                  {patientFields.map((field, index) => (
                    <button
                      key={field}
                      className={
                        index === currentQuestion
                          ? "h-2.5 w-8 rounded-full bg-teal-700"
                          : "h-2.5 w-2.5 rounded-full bg-zinc-300"
                      }
                      type="button"
                      aria-label={`Ir a pregunta ${index + 1}`}
                      onClick={() => setCurrentQuestion(index)}
                    />
                  ))}
                </div>

                <button
                  className="h-11 rounded-md bg-zinc-950 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                  type="button"
                  onClick={() =>
                    setCurrentQuestion((question) =>
                      Math.min(question + 1, patientFields.length - 1),
                    )
                  }
                  disabled={currentQuestion === patientFields.length - 1}
                >
                  Siguiente
                </button>
              </div>
            </div>
          </section>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
            <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold uppercase text-teal-700">
                Resultado del test
              </p>
              <button
                className="mt-4 h-11 w-full rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                type="button"
                onClick={submitPrediction}
                disabled={isLoading}
              >
                {isLoading ? "Calculando..." : "Finalizar test"}
              </button>

              {prediction ? (
                <div className="mt-5 flex flex-col gap-3">
                  <div>
                    <p className="text-sm font-medium text-zinc-500">
                      Resultado
                    </p>
                    <p className="text-xl font-semibold text-zinc-950">
                      {prediction.result}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-500">
                      Probabilidad
                    </p>
                    <p className="text-3xl font-semibold text-teal-700">
                      {(prediction.probability * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              ) : null}

              {error ? (
                <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              ) : null}
            </section>

            <section className="rounded-lg border border-zinc-200 bg-white p-5 text-sm text-zinc-600 shadow-sm">
              <p className="font-medium text-zinc-950">Progreso</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100">
                <div
                  className="h-full rounded-full bg-teal-700"
                  style={{ width: `${completion}%` }}
                />
              </div>
              <p className="mt-2">
                {completedQuestions} de {patientFields.length} respuestas
              </p>
            </section>
          </aside>
        </div>

        <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-200 px-5 py-4">
              <p className="text-sm font-semibold uppercase text-teal-700">
                Seccion B
              </p>
              <h2 className="mt-1 text-xl font-semibold text-zinc-950">
                GoEmotions 28 emociones
              </h2>
            </div>

            <label className="flex flex-col gap-3 p-5">
              <span className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
                  1
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-sm font-semibold text-zinc-900">
                    Respuesta abierta
                  </span>
                  <span className="text-xs leading-5 text-zinc-500">
                    Texto en español. El backend lo traduce a inglés y evalua 28 emociones.
                  </span>
                </span>
              </span>
              <textarea
                className="min-h-36 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm leading-6 text-zinc-950 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100"
                value={emotionText}
                onChange={(event) => setEmotionText(event.target.value)}
              />
            </label>
          </div>

          <aside className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold uppercase text-teal-700">
              Resultado GoEmotions
            </p>
            <button
              className="mt-4 h-11 w-full rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              type="button"
              onClick={submitEmotionPrediction}
              disabled={isEmotionLoading || emotionText.trim().length === 0}
            >
              {isEmotionLoading ? "Analizando..." : "Finalizar seccion"}
            </button>

            {emotionPrediction ? (
              <div className="mt-5 flex flex-col gap-4">
                <div>
                  <p className="text-sm font-medium text-zinc-500">
                    Emocion principal
                  </p>
                  <p className="text-2xl font-semibold text-teal-700">
                    {emotionPrediction.emocion_predicha}
                  </p>
                </div>

                {emotionPrediction.traduccion_en ? (
                  <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
                    <p className="text-sm font-medium text-zinc-500">
                      Traduccion usada
                    </p>
                    <p className="mt-1 text-sm leading-6 text-zinc-800">
                      {emotionPrediction.traduccion_en}
                    </p>
                  </div>
                ) : null}

                {emotionPrediction.emociones_detectadas ? (
                  <div>
                    <p className="text-sm font-medium text-zinc-500">
                      Detectadas por umbral
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {emotionPrediction.emociones_detectadas.map(
                        ([emotion, probability]) => (
                          <span
                            key={emotion}
                            className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900"
                          >
                            {emotion} · {(probability * 100).toFixed(1)}%
                          </span>
                        ),
                      )}
                    </div>
                  </div>
                ) : null}

                <div>
                  <p className="text-sm font-medium text-zinc-500">
                    Top 5 emociones
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    {(emotionPrediction.top_5 ?? emotionPrediction.probabilidades.slice(0, 5)).map(
                      ([emotion, probability], index) => (
                        <div key={emotion} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="font-medium text-zinc-700">
                              {index + 1}. {emotion}
                            </span>
                            <span className="text-zinc-500">
                              {(probability * 100).toFixed(2)}%
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
                            <div
                              className="h-full rounded-full bg-teal-700"
                              style={{ width: `${probability * 100}%` }}
                            />
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>
            ) : null}

            {emotionError ? (
              <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {emotionError}
              </p>
            ) : null}
          </aside>
        </section>
      </section>
    </main>
  );
}
