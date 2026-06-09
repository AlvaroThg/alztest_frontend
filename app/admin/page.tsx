"use client";

import { useEffect, useState } from "react";

type LoginResponse = {
  access_token: string;
  token_type: string;
};

type PredictionStats = {
  total: number;
  positive: number;
  negative: number;
  average_probability: number;
  over_time_last_30_days: { date: string; count: number }[];
};

type Overview = {
  total_predictions: number;
  date_range: { from: string; to: string };
  recent_activity: { created_at: string; result: string; probability: number }[];
};

type ModelInfo = {
  nombre_modelo: string;
  cv_auc: number;
  hiperparametros: Record<string, unknown>;
  features: string[];
};

type PredictionItem = {
  id: string;
  created_at: string;
  edad: number;
  genero_fem: number;
  ttr: number;
  mlu: number;
  pausas: number;
  densidad_semantica: number;
  prediction: number;
  result: string;
  probability: number;
};

type PredictionsList = {
  total: number;
  skip: number;
  limit: number;
  items: PredictionItem[];
};

const pageSize = 20;

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("detectai_token");
  });
  const isAuthenticated = token !== null;
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [stats, setStats] = useState<PredictionStats | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [predictions, setPredictions] = useState<PredictionsList | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [dashboardError, setDashboardError] = useState("");

  const fetchDashboardData = async (authToken: string) => {
    const headers = { Authorization: `Bearer ${authToken}` };
    try {
      const [statsRes, overviewRes, modelRes, predictionsRes] = await Promise.all([
        fetch("/api/detectai/admin/stats/predictions", { headers }),
        fetch("/api/detectai/admin/stats/overview", { headers }),
        fetch("/api/detectai/admin/stats/model-info", { headers }),
        fetch(`/api/detectai/admin/predictions?skip=0&limit=${pageSize}`, { headers }),
      ]);

      const statsData = (await statsRes.json()) as PredictionStats;
      const overviewData = (await overviewRes.json()) as Overview;
      const modelData = (await modelRes.json()) as ModelInfo;
      const predictionsData = (await predictionsRes.json()) as PredictionsList;

      setStats(statsData);
      setOverview(overviewData);
      setModelInfo(modelData);
      setPredictions(predictionsData);
    } catch {
      setDashboardError("Error al cargar datos del dashboard.");
    }
  };

  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    const load = async () => {
      try {
        const [statsRes, overviewRes, modelRes, predictionsRes] = await Promise.all([
          fetch("/api/detectai/admin/stats/predictions", { headers }),
          fetch("/api/detectai/admin/stats/overview", { headers }),
          fetch("/api/detectai/admin/stats/model-info", { headers }),
          fetch(`/api/detectai/admin/predictions?skip=0&limit=${pageSize}`, { headers }),
        ]);
        setStats((await statsRes.json()) as PredictionStats);
        setOverview((await overviewRes.json()) as Overview);
        setModelInfo((await modelRes.json()) as ModelInfo);
        setPredictions((await predictionsRes.json()) as PredictionsList);
      } catch {
        setDashboardError("Error al cargar datos del dashboard.");
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPredictionsPage = async (page: number) => {
    const skip = page * pageSize;
    const headers = { Authorization: `Bearer ${token}` };
    const res = await fetch(`/api/detectai/admin/predictions?skip=${skip}&limit=${pageSize}`, { headers });
    const data = (await res.json()) as PredictionsList;
    setPredictions(data);
    setCurrentPage(page);
  };

  const handleLogin = async () => {
    if (!loginUsername || !loginPassword) {
      setLoginError("Ingrese usuario y contraseña.");
      return;
    }
    setIsLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/detectai/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      if (!res.ok) {
        throw new Error("Credenciales invalidas.");
      }
      const data = (await res.json()) as LoginResponse;
      localStorage.setItem("detectai_token", data.access_token);
      setToken(data.access_token);
      fetchDashboardData(data.access_token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Error al iniciar sesion.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("detectai_token");
    setToken(null);
    setStats(null);
    setOverview(null);
    setModelInfo(null);
    setPredictions(null);
    setCurrentPage(0);
    setDashboardError("");
    setLoginUsername("");
    setLoginPassword("");
    setLoginError("");
  };

  if (!isAuthenticated) {
    return (
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-6 py-12 lg:px-8">
        <div className="w-full max-w-md">
          <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical-lg)]">
            <div className="flex items-center gap-4 border-b border-outline-variant/70 px-6 py-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Acceso restringido</p>
                <h1 className="text-title text-on-surface">Panel de administración</h1>
              </div>
            </div>
            <div className="p-6">
              <div className="flex flex-col gap-5">
                <label className="flex flex-col gap-2">
                  <span className="text-base font-semibold text-on-surface">Usuario</span>
                  <input
                    className="h-14 rounded-lg border border-outline-variant bg-surface-low px-4 text-body text-on-surface outline-none transition focus:border-secondary focus:bg-surface-lowest focus:ring-4 focus:ring-secondary/15"
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <span className="text-base font-semibold text-on-surface">Contraseña</span>
                  <input
                    className="h-14 rounded-lg border border-outline-variant bg-surface-low px-4 text-body text-on-surface outline-none transition focus:border-secondary focus:bg-surface-lowest focus:ring-4 focus:ring-secondary/15"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
                  />
                </label>
                <button
                  className="h-14 rounded-lg bg-secondary px-4 text-body font-semibold text-on-secondary shadow-[var(--shadow-clinical)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-surface-dim disabled:text-on-surface-variant disabled:shadow-none"
                  type="button"
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? "Ingresando…" : "Iniciar sesión"}
                </button>
                {loginError ? (
                  <p className="flex items-start gap-2.5 rounded-lg border border-error/40 bg-error-container/60 p-4 text-base text-on-error-container">
                    <svg className="mt-0.5 size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
                    </svg>
                    {loginError}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const maxCount = Math.max(...(stats?.over_time_last_30_days?.map((d) => d.count) ?? [1]), 1);
  const totalPages = predictions ? Math.ceil(predictions.total / pageSize) : 0;
  const fromItem = predictions ? currentPage * pageSize + 1 : 0;
  const toItem = predictions ? Math.min((currentPage + 1) * pageSize, predictions.total) : 0;

  return (
    <main className="mx-auto w-full max-w-[1280px] px-6 py-10 lg:px-8">
      <div className="flex flex-col gap-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-secondary">CogniScan</p>
            <h1 className="text-headline text-primary">Panel de administración</h1>
          </div>
          <button
            className="flex h-12 items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-5 text-base font-semibold text-on-surface-variant transition hover:border-outline hover:text-on-surface"
            type="button"
            onClick={handleLogout}
          >
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Cerrar sesión
          </button>
        </div>

        {dashboardError ? (
          <p className="flex items-start gap-2.5 rounded-lg border border-error/40 bg-error-container/60 p-4 text-base text-on-error-container">
            <svg className="mt-0.5 size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" />
            </svg>
            {dashboardError}
          </p>
        ) : null}

        {!stats || !overview || !modelInfo || !predictions ? (
          <div className="flex flex-col gap-7">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-xl border border-outline-variant bg-surface-lowest p-5">
                  <div className="skeleton h-4 w-24" />
                  <div className="skeleton mt-3 h-9 w-16" />
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface-lowest p-6">
              <div className="skeleton h-6 w-48" />
              <div className="skeleton mt-4 h-8 w-28" />
              <div className="mt-4 flex flex-wrap gap-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton h-6 w-20 rounded-md" />
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface-lowest p-6">
              <div className="skeleton h-6 w-40" />
              <div className="mt-5 flex h-32 items-end gap-1">
                {Array.from({ length: 30 }).map((_, i) => (
                  <div key={i} className="skeleton flex-1 rounded-t" style={{ height: `${30 + ((i * 37) % 70)}%` }} />
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface-lowest p-6">
              <div className="skeleton h-6 w-36" />
              <div className="mt-5 space-y-3">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="skeleton h-10 w-full" />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 shadow-[var(--shadow-clinical)]">
                <p className="text-sm font-medium text-on-surface-variant">Total predicciones</p>
                <p className="mt-1 text-headline text-primary">{overview.total_predictions}</p>
              </div>
              <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 shadow-[var(--shadow-clinical)]">
                <p className="text-sm font-medium text-on-surface-variant">Positivos</p>
                <p className="mt-1 text-headline text-error">{stats.positive}</p>
              </div>
              <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 shadow-[var(--shadow-clinical)]">
                <p className="text-sm font-medium text-on-surface-variant">Negativos</p>
                <p className="mt-1 text-headline text-secondary">{stats.negative}</p>
              </div>
              <div className="rounded-xl border border-outline-variant bg-surface-lowest p-5 shadow-[var(--shadow-clinical)]">
                <p className="text-sm font-medium text-on-surface-variant">Probabilidad promedio</p>
                <p className="mt-1 text-headline text-primary">
                  {(stats.average_probability * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical)]">
              <div className="border-b border-outline-variant/70 px-6 py-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Modelo</p>
                <h2 className="text-title text-on-surface">{modelInfo.nombre_modelo}</h2>
              </div>
              <div className="p-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-on-surface-variant">CV AUC</p>
                    <p className="text-headline text-primary">
                      {(modelInfo.cv_auc * 100).toFixed(2)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-on-surface-variant">Features</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(modelInfo.features ?? []).map((feature) => (
                        <span
                          key={feature}
                          className="rounded-md bg-surface-container px-2.5 py-1 text-sm font-medium text-on-surface-variant"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <details className="group mt-5">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-semibold text-on-surface">
                    <svg
                      className="size-5 text-secondary transition group-open:rotate-90"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                    Hiperparámetros
                  </summary>
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-outline-variant bg-surface-low p-4 text-sm text-on-surface-variant">
                    {JSON.stringify(modelInfo.hiperparametros, null, 2)}
                  </pre>
                </details>
              </div>
            </div>

            <div className="rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical)]">
              <div className="border-b border-outline-variant/70 px-6 py-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Actividad</p>
                <h2 className="text-title text-on-surface">Últimos 30 días</h2>
              </div>
              <div className="p-6">
                <div className="flex h-32 items-end gap-1">
                  {(stats?.over_time_last_30_days ?? []).map((item) => (
                    <div key={item.date} className="flex h-full flex-1 flex-col items-center justify-end">
                      <div
                        className="min-h-[2px] w-full rounded-t bg-secondary transition-all hover:bg-secondary/80"
                        style={{ height: `${(item.count / maxCount) * 100}%` }}
                        title={`${item.date}: ${item.count}`}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-1">
                  {(stats?.over_time_last_30_days ?? []).map((item) => (
                    <div key={item.date} className="flex-1 text-center">
                      <span className="text-[10px] text-on-surface-variant">{item.date.slice(5)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-outline-variant bg-surface-lowest shadow-[var(--shadow-clinical)]">
              <div className="border-b border-outline-variant/70 px-6 py-5">
                <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Predicciones</p>
                <h2 className="text-title text-on-surface">Historial</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-base">
                  <thead className="border-b border-outline-variant bg-surface-low">
                    <tr>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">Fecha</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">Edad</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">Género</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">TTR</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">MLU</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">Pausas</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">Densidad</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">Resultado</th>
                      <th className="px-4 py-3.5 font-semibold text-on-surface">Probabilidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(predictions?.items ?? []).map((item) => (
                      <tr key={item.id} className="border-b border-outline-variant/50 transition hover:bg-surface-low">
                        <td className="px-4 py-3.5 text-on-surface-variant">
                          {new Date(item.created_at).toLocaleDateString("es")}
                        </td>
                        <td className="px-4 py-3.5 text-on-surface-variant">{item.edad}</td>
                        <td className="px-4 py-3.5 text-on-surface-variant">
                          {item.genero_fem === 1 ? "Femenino" : "Masculino"}
                        </td>
                        <td className="px-4 py-3.5 text-on-surface-variant">{item.ttr.toFixed(4)}</td>
                        <td className="px-4 py-3.5 text-on-surface-variant">{item.mlu.toFixed(4)}</td>
                        <td className="px-4 py-3.5 text-on-surface-variant">{item.pausas.toFixed(4)}</td>
                        <td className="px-4 py-3.5 text-on-surface-variant">{item.densidad_semantica.toFixed(4)}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className={
                              item.result === "Riesgo de Deterioro Cognitivo"
                                ? "inline-block rounded-md bg-error-container/60 px-2.5 py-1 text-sm font-semibold text-on-error-container"
                                : "inline-block rounded-md bg-secondary-container/50 px-2.5 py-1 text-sm font-semibold text-on-secondary-container"
                            }
                          >
                            {item.result}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-on-surface-variant">
                          {(item.probability * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-outline-variant/70 px-6 py-4">
                <p className="text-base text-on-surface-variant">
                  Mostrando {fromItem}–{toItem} de {predictions.total} predicciones
                </p>
                <div className="flex gap-2">
                  <button
                    className="h-11 rounded-lg border border-outline-variant bg-surface-lowest px-5 text-base font-semibold text-on-surface-variant transition hover:border-outline hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
                    type="button"
                    onClick={() => fetchPredictionsPage(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    Anterior
                  </button>
                  <button
                    className="h-11 rounded-lg border border-outline-variant bg-surface-lowest px-5 text-base font-semibold text-on-surface-variant transition hover:border-outline hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-40"
                    type="button"
                    onClick={() => fetchPredictionsPage(currentPage + 1)}
                    disabled={currentPage >= totalPages - 1}
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
