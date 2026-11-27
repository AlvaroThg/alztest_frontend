"use client";

import { LogOut } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/Button";
import { FriendlyError, getJson, login } from "@/lib/api";
import { RISK_COPY, RISK_ORDER } from "@/lib/risk-copy";

// Panel interno del equipo: cuántas pruebas hubo, con qué resultado y qué
// modelo está activo. El token se guarda en sessionStorage: se borra al
// cerrar la pestaña.

const TOKEN_KEY = "alztest_admin_token";
const PAGE_SIZE = 20;

type Summary = {
  total: number;
  by_risk_level: Record<string, number>;
  by_input_mode: Record<string, number>;
  last_30_days: { day: string; count: number }[];
};

type ScreeningRow = {
  id: string;
  created_at: string;
  age: number;
  sex: string;
  input_mode: string;
  risk_level: "green" | "amber" | "red";
  probability: number;
  model_version: string;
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
  const [error, setError] = useState("");

  const fetchWithToken = useCallback(
    <T,>(path: string) => getJson<T>(path, { Authorization: `Bearer ${token}` }),
    [token],
  );

  useEffect(() => {
    Promise.all([fetchWithToken<Summary>("/admin/summary"), fetchWithToken<ModelInfo>("/admin/model")])
      .then(([summaryData, modelData]) => {
        setSummary(summaryData);
        setModel(modelData);
      })
      .catch(() => onSignOut()); // token vencido: volver a iniciar sesión
  }, [fetchWithToken, onSignOut]);

  useEffect(() => {
    fetchWithToken<ScreeningPage>(`/admin/screenings?skip=${pageNumber * PAGE_SIZE}&limit=${PAGE_SIZE}`)
      .then(setPage)
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Error al cargar las pruebas."));
  }, [fetchWithToken, pageNumber]);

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

      {/* Historial */}
      <section className="overflow-hidden rounded-xl border border-line">
        <h2 className="border-b border-line px-6 py-5 text-title">Historial</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="bg-tint">
              <tr>
                {["Código", "Fecha", "Edad", "Sexo", "Modo", "Resultado", "Puntaje"].map((title) => (
                  <th key={title} className="px-5 py-3.5 font-bold">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(page?.items ?? []).map((item) => (
                <tr key={item.id} className="border-t border-line">
                  <td className="px-5 py-3.5 font-mono font-bold">{item.id.slice(0, 8).toUpperCase()}</td>
                  <td className="px-5 py-3.5 text-ink-soft">{new Date(item.created_at).toLocaleString("es-BO")}</td>
                  <td className="px-5 py-3.5">{item.age}</td>
                  <td className="px-5 py-3.5">{item.sex === "female" ? "Mujer" : "Hombre"}</td>
                  <td className="px-5 py-3.5">{item.input_mode === "audio" ? "Voz" : "Texto"}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <span className={`size-3 rounded-full ${RISK_COPY[item.risk_level].dotClass}`} aria-hidden />
                      {RISK_COPY[item.risk_level].title}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 tabular-nums">{item.probability.toFixed(2)}</td>
                </tr>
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

function Metric({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-base text-ink-soft">{label}</dt>
      <dd className="text-headline">{typeof value === "number" ? value.toFixed(3) : "—"}</dd>
    </div>
  );
}
