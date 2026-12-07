"use client";

import { ChevronDown, Download, LogOut, Trash2, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/Button";
import { deleteRequest, downloadFile, FriendlyError, getJson, login, putJson } from "@/lib/api";
import { RISK_COPY, RISK_ORDER } from "@/lib/risk-copy";

// Panel interno del equipo: cuántas pruebas hubo, con qué resultado, qué
// modelo está activo y qué pruebas sirven para reentrenarlo. El token se
// guarda en sessionStorage: se borra al cerrar la pestaña.

const TOKEN_KEY = "alztest_admin_token";
const PAGE_SIZE = 20;

type Summary = {
  total: number;
  by_risk_level: Record<string, number>;
  by_input_mode: Record<string, number>;
  last_30_days: { day: string; count: number }[];
  with_out_of_range: number;
  with_transcript: number;
  labeled: number;
};

type LabelGroup = "control" | "deterioro" | "simulado";

const LABEL_OPTIONS: { value: LabelGroup; label: string; help: string }[] = [
  { value: "control", label: "Control", help: "Persona sin deterioro conocido." },
  { value: "deterioro", label: "Deterioro", help: "Persona con diagnóstico de deterioro cognitivo." },
  {
    value: "simulado",
    label: "Simulado",
    help: "Alguien del equipo imitando el habla con deterioro. No se usa para entrenar salvo que se pida.",
  },
];

type ScreeningRow = {
  id: string;
  created_at: string;
  age: number;
  sex: string;
  input_mode: string;
  risk_level: "green" | "amber" | "red";
  probability: number;
  model_version: string;
  out_of_range_count: number;
  has_transcript: boolean;
  label_group: LabelGroup | null;
  participant_ref: string | null;
};

type ScreeningDetail = ScreeningRow & {
  transcript: string | null;
  features: Record<string, number>;
  out_of_range_signals: string[];
};

type ScreeningPage = { total: number; items: ScreeningRow[] };

type ModelInfo = {
  version: string;
  algorithm: string | null;
  trained_at: string | null;
  thresholds: { amber_from: number; red_from: number };
  metrics: Record<string, unknown>;
  warning: string | null;
  features: { name: string; label: string; weight: number }[];
};

// El token vive en sessionStorage. React lo lee con useSyncExternalStore:
// en el servidor no hay token (se muestra el formulario) y en el navegador
// se lee el guardado, sin parpadeos ni renders de más.
const tokenListeners = new Set<() => void>();

function subscribeToToken(onChange: () => void) {
  tokenListeners.add(onChange);
  return () => tokenListeners.delete(onChange);
}

function readSavedToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Navegación privada estricta: el panel funciona hasta recargar.
  }
  tokenListeners.forEach((notify) => notify());
}

export default function AdminPage() {
  const token = useSyncExternalStore(subscribeToToken, readSavedToken, () => null);
  const signOut = useCallback(() => saveToken(null), []);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
      {token ? (
        <Dashboard token={token} onSignOut={signOut} />
      ) : (
        <LoginForm onSuccess={saveToken} />
      )}
    </div>
  );
}

function LoginForm({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await login(username, password);
      onSuccess(response.access_token);
    } catch (caught) {
      setError(caught instanceof FriendlyError ? caught.message : "No pudimos iniciar sesión.");
    } finally {
      setBusy(false);
    }
  }

  const inputClass = "mt-2 block h-14 w-full rounded-md border-2 border-line bg-paper px-4 text-lg outline-none focus:border-ink";

  return (
    <form onSubmit={submit} className="mx-auto max-w-md rounded-xl border border-line p-8">
      <p className="text-eyebrow text-ink-soft">Solo para el equipo</p>
      <h1 className="mt-2 text-headline">Panel de alztest</h1>
      <label className="mt-8 block font-bold">
        Usuario
        <input className={inputClass} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
      </label>
      <label className="mt-5 block font-bold">
        Contraseña
        <input
          className={inputClass}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
      </label>
      {error && (
        <p role="alert" className="mt-4 font-semibold text-risk">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="mt-8 w-full" disabled={busy || !username || !password}>
        {busy ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}

function Dashboard({ token, onSignOut }: { token: string; onSignOut: () => void }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [model, setModel] = useState<ModelInfo | null>(null);
  const [page, setPage] = useState<ScreeningPage | null>(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  // Cambia cada vez que se etiqueta o borra una prueba, para volver a pedir los datos.
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");

  const authorization = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
  const fetchWithToken = useCallback(<T,>(path: string) => getJson<T>(path, authorization), [authorization]);
  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    Promise.all([fetchWithToken<Summary>("/admin/summary"), fetchWithToken<ModelInfo>("/admin/model")])
      .then(([summaryData, modelData]) => {
        setSummary(summaryData);
        setModel(modelData);
      })
      .catch(() => onSignOut()); // token vencido: volver a iniciar sesión
  }, [fetchWithToken, onSignOut, refreshKey]);

  useEffect(() => {
    fetchWithToken<ScreeningPage>(`/admin/screenings?skip=${pageNumber * PAGE_SIZE}&limit=${PAGE_SIZE}`)
      .then(setPage)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Error al cargar las pruebas."));
  }, [fetchWithToken, pageNumber, refreshKey]);

  async function exportDataset() {
    setError("");
    try {
      await downloadFile("/admin/export/dataset.csv", "alztest_live.csv", authorization);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No pudimos exportar el dataset.");
    }
  }

  const featureLabels: Record<string, string> = Object.fromEntries(
    (model?.features ?? []).map((feature) => [feature.name, feature.label]),
  );
  const outOfRangeShare =
    summary && summary.total > 0 ? Math.round((100 * summary.with_out_of_range) / summary.total) : 0;
  const busiestDay = Math.max(1, ...(summary?.last_30_days.map((item) => item.count) ?? [1]));
  const totalPages = page ? Math.max(1, Math.ceil(page.total / PAGE_SIZE)) : 1;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-eyebrow text-ink-soft">alztest</p>
          <h1 className="text-display">Panel</h1>
        </div>
        <Button variant="secondary" onClick={onSignOut}>
          <LogOut className="size-5" aria-hidden />
          Salir
        </Button>
      </header>

      {error && <p className="font-semibold text-risk">{error}</p>}

      {/* Números principales */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Pruebas completadas" value={summary?.total} />
        {RISK_ORDER.map((level) => (
          <StatCard
            key={level}
            label={RISK_COPY[level].title}
            value={summary?.by_risk_level[level] ?? (summary ? 0 : undefined)}
            dotClass={RISK_COPY[level].dotClass}
          />
        ))}
      </section>

      {/* Actividad */}
      <section className="rounded-xl border border-line p-6">
        <h2 className="text-title">Pruebas por día (últimos 30 días)</h2>
        <p className="text-base text-ink-soft">
          Por voz: {summary?.by_input_mode.audio ?? 0} · Escritas: {summary?.by_input_mode.text ?? 0}
        </p>
        <div className="mt-6 flex h-36 items-end gap-1">
          {(summary?.last_30_days ?? []).map((item) => (
            <div
              key={item.day}
              title={`${item.day}: ${item.count}`}
              className="min-h-1 flex-1 rounded-t bg-ink"
              style={{ height: `${(item.count / busiestDay) * 100}%` }}
            />
          ))}
          {summary?.last_30_days.length === 0 && <p className="text-ink-soft">Todavía no hay pruebas.</p>}
        </div>
      </section>

      {/* Datos para reentrenar */}
      <section className="rounded-xl border border-line p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-title">Datos para reentrenar</h2>
            <p className="max-w-2xl text-base text-ink-soft">
              Solo se guarda el texto de quien marcó la casilla de consentimiento. Etiqueta cada prueba abriéndola en el
              historial y exporta el dataset para entrenar con <code className="font-mono">training/train_model.py</code>.
            </p>
          </div>
          <Button variant="secondary" onClick={exportDataset} disabled={!summary?.labeled}>
            <Download className="size-5" aria-hidden />
            Exportar dataset (CSV)
          </Button>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          <Metric label="Con texto guardado" value={summary?.with_transcript} decimals={0} />
          <Metric label="Etiquetadas (listas para entrenar)" value={summary?.labeled} decimals={0} />
          <Metric
            label="Con señales fuera de rango"
            value={summary?.with_out_of_range}
            decimals={0}
            suffix={summary ? ` (${outOfRangeShare}%)` : ""}
          />
        </dl>
        {outOfRangeShare >= 20 && (
          <p className="mt-4 flex items-start gap-2 rounded-md bg-tint p-4 text-base">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            Muchas pruebas traen valores que el modelo no vio al entrenar: el habla real se aleja de los datos de
            entrenamiento. Conviene reentrenar con las pruebas etiquetadas.
          </p>
        )}
      </section>

      {/* Historial */}
      <section className="overflow-hidden rounded-xl border border-line">
        <h2 className="border-b border-line px-6 py-5 text-title">Historial</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="bg-tint">
              <tr>
                {HISTORY_COLUMNS.map((title) => (
                  <th key={title} className="whitespace-nowrap px-5 py-3.5 font-bold">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(page?.items ?? []).map((item) => (
                <HistoryRow
                  key={item.id}
                  item={item}
                  isOpen={openId === item.id}
                  onToggle={() => setOpenId((current) => (current === item.id ? null : item.id))}
                  fetchDetail={() => fetchWithToken<ScreeningDetail>(`/admin/screenings/${item.id}`)}
                  authorization={authorization}
                  featureLabels={featureLabels}
                  onChanged={refresh}
                />
              ))}
            </tbody>
          </table>
        </div>
        <footer className="flex items-center justify-between border-t border-line px-6 py-4">
          <p className="text-base text-ink-soft">
            Página {pageNumber + 1} de {totalPages} · {page?.total ?? 0} pruebas
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={pageNumber === 0} onClick={() => setPageNumber((n) => n - 1)}>
              Anterior
            </Button>
            <Button variant="secondary" disabled={pageNumber + 1 >= totalPages} onClick={() => setPageNumber((n) => n + 1)}>
              Siguiente
            </Button>
          </div>
        </footer>
      </section>

      {/* Modelo */}
      {model && (
        <section className="rounded-xl border border-line p-6">
          <h2 className="text-title">Modelo {model.version}</h2>
          <p className="text-base text-ink-soft">{model.algorithm}</p>
          {model.warning && <p className="mt-3 rounded-md bg-tint p-4 text-base font-semibold">{model.warning}</p>}
          <dl className="mt-6 grid gap-4 sm:grid-cols-4">
            <Metric label="AUC (prueba final)" value={model.metrics.test_auc} />
            <Metric label="AUC (validación cruzada)" value={model.metrics.logistic_regression_cv_auc} />
            <Metric label="Ámbar desde" value={model.thresholds.amber_from} />
            <Metric label="Rojo desde" value={model.thresholds.red_from} />
          </dl>
          <h3 className="mt-8 font-bold">Peso de cada señal</h3>
          <p className="text-base text-ink-soft">Positivo: empuja hacia «consultar». Negativo: hacia «sin señales».</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {[...model.features]
              .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
              .map((feature) => (
                <li key={feature.name} className="flex justify-between rounded-md bg-tint px-4 py-2.5 text-base">
                  <span>{feature.label}</span>
                  <span className="font-mono font-bold">{feature.weight > 0 ? "+" : ""}{feature.weight.toFixed(2)}</span>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatCard({ label, value, dotClass }: { label: string; value?: number; dotClass?: string }) {
  return (
    <div className="rounded-xl border border-line p-5">
      <p className="flex items-center gap-2 text-base text-ink-soft">
        {dotClass && <span className={`size-3 rounded-full ${dotClass}`} aria-hidden />}
        {label}
      </p>
      {value === undefined ? <div className="skeleton mt-3 h-9 w-16" /> : <p className="mt-1 text-display">{value}</p>}
    </div>
  );
}

function Metric({
  label,
  value,
  decimals = 3,
  suffix = "",
}: {
  label: string;
  value: unknown;
  decimals?: number;
  suffix?: string;
}) {
  return (
    <div>
      <dt className="text-base text-ink-soft">{label}</dt>
      <dd className="text-headline">
        {typeof value === "number" ? value.toFixed(decimals) : "—"}
        {typeof value === "number" && suffix && <span className="text-lg text-ink-soft">{suffix}</span>}
      </dd>
    </div>
  );
}

const HISTORY_COLUMNS = ["", "Código", "Fecha", "Edad", "Sexo", "Modo", "Resultado", "Puntaje", "Fuera de rango", "Texto", "Etiqueta"];

const LABEL_NAMES: Record<LabelGroup, string> = { control: "Control", deterioro: "Deterioro", simulado: "Simulado" };

type HistoryRowProps = {
  item: ScreeningRow;
  isOpen: boolean;
  onToggle: () => void;
  fetchDetail: () => Promise<ScreeningDetail>;
  authorization: HeadersInit;
  featureLabels: Record<string, string>;
  onChanged: () => void;
};

function HistoryRow({ item, isOpen, onToggle, fetchDetail, authorization, featureLabels, onChanged }: HistoryRowProps) {
  const cell = "px-5 py-3.5";
  return (
    <>
      <tr className="border-t border-line">
        <td className={cell}>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Cerrar detalle" : "Ver detalle y etiquetar"}
            className="grid size-9 place-items-center rounded-md hover:bg-tint"
          >
            <ChevronDown className={`size-5 transition ${isOpen ? "rotate-180" : ""}`} aria-hidden />
          </button>
        </td>
        <td className={`${cell} font-mono font-bold`}>{item.id.slice(0, 8).toUpperCase()}</td>
        <td className={`${cell} whitespace-nowrap text-ink-soft`}>{new Date(item.created_at).toLocaleString("es-BO")}</td>
        <td className={cell}>{item.age}</td>
        <td className={cell}>{item.sex === "female" ? "Mujer" : "Hombre"}</td>
        <td className={cell}>{item.input_mode === "audio" ? "Voz" : "Texto"}</td>
        <td className={cell}>
          <span className="inline-flex items-center gap-2 whitespace-nowrap font-semibold">
            <span className={`size-3 rounded-full ${RISK_COPY[item.risk_level].dotClass}`} aria-hidden />
            {RISK_COPY[item.risk_level].title}
          </span>
        </td>
        <td className={`${cell} tabular-nums`}>{item.probability.toFixed(3)}</td>
        <td className={cell}>
          {item.out_of_range_count > 0 ? (
            <span className="inline-flex items-center gap-1.5 font-semibold" title="Señales con valores que el modelo no vio al entrenar">
              <TriangleAlert className="size-4" aria-hidden />
              {item.out_of_range_count}
            </span>
          ) : (
            <span className="text-ink-soft">—</span>
          )}
        </td>
        <td className={cell}>{item.has_transcript ? "Sí" : <span className="text-ink-soft">No</span>}</td>
        <td className={cell}>
          {item.label_group ? (
            <span className="whitespace-nowrap font-semibold">
              {LABEL_NAMES[item.label_group]}
              {item.participant_ref && <span className="font-normal text-ink-soft"> · {item.participant_ref}</span>}
            </span>
          ) : (
            <span className="text-ink-soft">—</span>
          )}
        </td>
      </tr>
      {isOpen && (
        <tr className="border-t border-line bg-tint/50">
          <td colSpan={HISTORY_COLUMNS.length} className="px-6 py-6">
            <ScreeningDetailPanel
              fetchDetail={fetchDetail}
              authorization={authorization}
              featureLabels={featureLabels}
              onChanged={onChanged}
            />
          </td>
        </tr>
      )}
    </>
  );
}

type DetailPanelProps = Pick<HistoryRowProps, "fetchDetail" | "authorization" | "featureLabels" | "onChanged">;

function ScreeningDetailPanel({ fetchDetail, authorization, featureLabels, onChanged }: DetailPanelProps) {
  const [detail, setDetail] = useState<ScreeningDetail | null>(null);
  const [labelGroup, setLabelGroup] = useState<LabelGroup | "">("");
  const [participantRef, setParticipantRef] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchDetail()
      .then((data) => {
        setDetail(data);
        setLabelGroup(data.label_group ?? "");
        setParticipantRef(data.participant_ref ?? "");
      })
      .catch((caught) => setMessage(caught instanceof Error ? caught.message : "No pudimos cargar la prueba."));
  }, [fetchDetail]);

  if (!detail) {
    return message ? <p className="font-semibold text-risk">{message}</p> : <div className="skeleton h-24 w-full" />;
  }

  async function saveLabel() {
    if (!detail) return;
    setBusy(true);
    setMessage("");
    try {
      const updated = await putJson<ScreeningDetail>(
        `/admin/screenings/${detail.id}/label`,
        { label_group: labelGroup || null, participant_ref: participantRef || null },
        authorization,
      );
      setDetail(updated);
      setMessage("Etiqueta guardada.");
      onChanged();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "No pudimos guardar la etiqueta.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!detail || !window.confirm("¿Borrar esta prueba? No se puede deshacer.")) return;
    setBusy(true);
    try {
      await deleteRequest(`/admin/screenings/${detail.id}`, authorization);
      onChanged();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "No pudimos borrar la prueba.");
      setBusy(false);
    }
  }

  const selectedHelp = LABEL_OPTIONS.find((option) => option.value === labelGroup)?.help;

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div>
        <h3 className="font-bold">Lo que dijo</h3>
        {detail.transcript ? (
          <p className="mt-2 rounded-md border border-line bg-paper p-4 text-base">{detail.transcript}</p>
        ) : (
          <p className="mt-2 text-base text-ink-soft">
            No se guardó el texto: la persona no marcó la casilla de consentimiento. Esta prueba no sirve para entrenar.
          </p>
        )}
        {detail.out_of_range_signals.length > 0 && (
          <p className="mt-4 flex items-start gap-2 text-base">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            <span>
              Fuera del rango que conoce el modelo:{" "}
              <strong>{detail.out_of_range_signals.map((name) => featureLabels[name] ?? name).join(", ")}</strong>. El
              resultado se calculó con el borde del rango.
            </span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="font-bold">Etiqueta para entrenar</h3>
        <label className="block text-base font-semibold">
          Grupo
          <select
            value={labelGroup}
            onChange={(event) => setLabelGroup(event.target.value as LabelGroup | "")}
            disabled={!detail.transcript}
            className="mt-1 block h-12 w-full rounded-md border-2 border-line bg-paper px-3 text-base"
          >
            <option value="">Sin etiqueta</option>
            {LABEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {selectedHelp && <p className="-mt-2 text-sm text-ink-soft">{selectedHelp}</p>}
        <label className="block text-base font-semibold">
          Quién la hizo (apodo, opcional)
          <input
            value={participantRef}
            onChange={(event) => setParticipantRef(event.target.value.slice(0, 100))}
            disabled={!detail.transcript}
            placeholder="Ej.: alvaro"
            className="mt-1 block h-12 w-full rounded-md border-2 border-line bg-paper px-3 text-base"
          />
          <span className="mt-1 block text-sm font-normal text-ink-soft">
            Usa el mismo apodo en todas las pruebas de una persona: así no quedan repartidas entre entrenamiento y
            prueba final.
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button onClick={saveLabel} disabled={busy || !detail.transcript}>
            Guardar etiqueta
          </Button>
          <Button variant="secondary" onClick={remove} disabled={busy}>
            <Trash2 className="size-5" aria-hidden />
            Borrar prueba
          </Button>
        </div>
        {message && (
          <p role="status" className="text-base font-semibold">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
