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
      <main className="min-h-screen bg-stone-100 text-zinc-950">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex min-h-[70vh] items-center justify-center">
            <div className="w-full max-w-sm">
              <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
                <div className="border-b border-zinc-200 px-5 py-4">
                  <p className="text-sm font-semibold uppercase text-teal-700">Acceso restringido</p>
                  <h1 className="mt-1 text-xl font-semibold text-zinc-950">Panel de administracion</h1>
                </div>
                <div className="p-5">
                  <div className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-semibold text-zinc-700">Usuario</span>
                      <input
                        className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100"
                        type="text"
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-semibold text-zinc-700">Contraseña</span>
                      <input
                        className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100"
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
                      />
                    </label>
                    <button
                      className="h-11 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
                      type="button"
                      onClick={handleLogin}
                      disabled={isLoggingIn}
                    >
                      {isLoggingIn ? "Ingresando..." : "Iniciar sesion"}
                    </button>
                    {loginError ? (
                      <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {loginError}
                      </p>
                    ) : null}
                  </div>
                </div>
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
    <main className="min-h-screen bg-stone-100 text-zinc-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-zinc-950">Panel de administracion</h1>
          <button
            className="h-11 rounded-md bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
            type="button"
            onClick={handleLogout}
          >
            Cerrar sesion
          </button>
        </div>

        {dashboardError ? (
          <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {dashboardError}
          </p>
        ) : null}

        {!stats || !overview || !modelInfo || !predictions ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="size-8 animate-spin rounded-full border-4 border-zinc-200 border-t-teal-700" />
              <p className="text-sm font-medium text-zinc-500">Cargando dashboard...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-lg border border-zinc-200 bg-white shadow-sm p-5">
                <p className="text-sm font-medium text-zinc-500">Total predicciones</p>
                <p className="mt-1 text-3xl font-semibold text-zinc-950">{overview.total_predictions}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-white shadow-sm p-5">
                <p className="text-sm font-medium text-zinc-500">Positivos</p>
                <p className="mt-1 text-3xl font-semibold text-red-600">{stats.positive}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-white shadow-sm p-5">
                <p className="text-sm font-medium text-zinc-500">Negativos</p>
                <p className="mt-1 text-3xl font-semibold text-teal-600">{stats.negative}</p>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-white shadow-sm p-5">
                <p className="text-sm font-medium text-zinc-500">Probabilidad promedio</p>
                <p className="mt-1 text-3xl font-semibold text-zinc-950">
                  {(stats.average_probability * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-200 px-5 py-4">
                <p className="text-sm font-semibold uppercase text-teal-700">Modelo</p>
                <h2 className="mt-1 text-xl font-semibold text-zinc-950">{modelInfo.nombre_modelo}</h2>
              </div>
              <div className="p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-zinc-500">CV AUC</p>
                    <p className="text-2xl font-semibold text-zinc-950">
                      {(modelInfo.cv_auc * 100).toFixed(2)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-500">Features</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {(modelInfo.features ?? []).map((feature) => (
                        <span
                          key={feature}
                          className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <details className="group mt-4">
                  <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-zinc-700">
                    <svg
                      className="size-4 transition group-open:rotate-90"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                    Hiperparametros
                  </summary>
                  <pre className="mt-3 overflow-x-auto rounded-md border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-700">
                    {JSON.stringify(modelInfo.hiperparametros, null, 2)}
                  </pre>
                </details>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-200 px-5 py-4">
                <p className="text-sm font-semibold uppercase text-teal-700">Actividad</p>
                <h2 className="mt-1 text-xl font-semibold text-zinc-950">Ultimos 30 dias</h2>
              </div>
              <div className="p-5">
                <div className="flex items-end gap-1 h-32">
                  {(stats?.over_time_last_30_days ?? []).map((item) => (
                    <div key={item.date} className="flex-1 flex flex-col items-center justify-end h-full">
                      <div
                        className="w-full bg-teal-700 rounded-t min-h-[2px]"
                        style={{ height: `${(item.count / maxCount) * 100}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-1">
                  {(stats?.over_time_last_30_days ?? []).map((item) => (
                    <div key={item.date} className="flex-1 text-center">
                      <span className="text-[10px] text-zinc-500">{item.date.slice(5)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white shadow-sm">
              <div className="border-b border-zinc-200 px-5 py-4">
                <p className="text-sm font-semibold uppercase text-teal-700">Predicciones</p>
                <h2 className="mt-1 text-xl font-semibold text-zinc-950">Historial</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-200 bg-zinc-50">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-zinc-700">Fecha</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">Edad</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">Genero</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">TTR</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">MLU</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">Pausas</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">Densidad</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">Resultado</th>
                      <th className="px-4 py-3 font-semibold text-zinc-700">Probabilidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(predictions?.items ?? []).map((item) => (
                      <tr key={item.id} className="border-b border-zinc-100">
                        <td className="px-4 py-3 text-zinc-600">
                          {new Date(item.created_at).toLocaleDateString("es")}
                        </td>
                        <td className="px-4 py-3 text-zinc-600">{item.edad}</td>
                        <td className="px-4 py-3 text-zinc-600">
                          {item.genero_fem === 1 ? "Femenino" : "Masculino"}
                        </td>
                        <td className="px-4 py-3 text-zinc-600">{item.ttr.toFixed(4)}</td>
                        <td className="px-4 py-3 text-zinc-600">{item.mlu.toFixed(4)}</td>
                        <td className="px-4 py-3 text-zinc-600">{item.pausas.toFixed(4)}</td>
                        <td className="px-4 py-3 text-zinc-600">{item.densidad_semantica.toFixed(4)}</td>
                        <td className="px-4 py-3">
                          <span
                            className={
                              item.result === "Riesgo de Deterioro Cognitivo"
                                ? "inline-block rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700"
                                : "inline-block rounded-md bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700"
                            }
                          >
                            {item.result}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-zinc-600">
                          {(item.probability * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-4">
                <p className="text-sm text-zinc-500">
                  Mostrando {fromItem}-{toItem} de {predictions.total} predicciones
                </p>
                <div className="flex gap-2">
                  <button
                    className="h-9 rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:text-zinc-400"
                    type="button"
                    onClick={() => fetchPredictionsPage(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    Anterior
                  </button>
                  <button
                    className="h-9 rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:text-zinc-400"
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
