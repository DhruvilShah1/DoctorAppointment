import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";

const API_BASE = (import.meta.env.PYTHON_URL || "").replace(/\/+$/, "");

async function apiRequest(path, accessToken, options = {}) {
  if (!API_BASE) {
    throw new Error("Python RAG API URL is not configured. Set PYTHON_URL.");
  }
  if (!accessToken) {
    throw new Error("Your admin session is missing. Please sign in again.");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${accessToken}`,
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

function LatencyChart({ points }) {
  const values = points
    .map((p) => Number(p.total_latency_ms))
    .filter((v) => Number.isFinite(v));

  if (values.length < 2) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500">
        Not enough requests to draw the latency graph yet.
      </div>
    );
  }

  const width = 760;
  const height = 220;
  const padding = 28;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const coords = values.map((value, index) => {
    const x = padding + (index / (values.length - 1)) * (width - padding * 2);
    const y = height - padding - ((value - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  });

  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white p-3">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
        <span>Older requests → Newer requests</span>
        <span>Milliseconds (ms)</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" role="img" aria-label="RAG total latency chart">
        {[0, 1, 2, 3].map((n) => {
          const y = padding + (n / 3) * (height - padding * 2);
          return <line key={n} x1={padding} x2={width - padding} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="4 5" />;
        })}
        <polyline
          points={coords.join(" ")}
          fill="none"
          stroke="#2563eb"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((point, index) => {
          const [cx, cy] = point.split(",");
          return <circle key={index} cx={cx} cy={cy} r="3.5" fill="#2563eb" />;
        })}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-slate-500">
        <span>Min: {Math.round(Math.min(...values))} ms</span>
        <span>Average: {Math.round(values.reduce((a, b) => a + b, 0) / values.length)} ms</span>
        <span>Max: {Math.round(Math.max(...values))} ms</span>
      </div>
    </div>
  );
}

function MetricCard({ label, value, suffix = "" }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">
        {value ?? "—"}{value != null ? suffix : ""}
      </p>
    </div>
  );
}

export default function RagAdminPage() {
  const { accessToken } = useAuth();
  const [enabled, setEnabled] = useState(null);
  const [storage, setStorage] = useState(null);
  const [summary, setSummary] = useState(null);
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (!accessToken) {
        throw new Error("Your admin session is missing. Please sign in again.");
      }

      const [statusData, summaryData, latencyData] = await Promise.all([
        apiRequest("/api/rag/status", accessToken),
        apiRequest("/api/metrics/summary", accessToken),
        apiRequest("/api/metrics/latency?limit=100", accessToken),
      ]);
      setEnabled(statusData.enabled);
      setStorage(statusData.storage);
      setSummary(summaryData.summary || {});
      setPoints(latencyData.points || []);
    } catch (err) {
      setError(err.message || "Unable to load admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const toggleRag = async () => {
    if (enabled === null || !accessToken) return;
    const nextValue = !enabled;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const data = await apiRequest("/api/rag/toggle", accessToken, {
        method: "PATCH",
        body: JSON.stringify({ enabled: nextValue }),
      });
      setEnabled(data.enabled);
      setMessage(data.message);
    } catch (err) {
      setError(err.message || "Could not change RAG status.");
    } finally {
      setLoading(false);
    }
  };

  const averageTotal = summary?.avg_total_ms == null ? null : Math.round(summary.avg_total_ms);
  const requestCount = summary?.requests ?? 0;

  if (!accessToken) {
    return (
      <main className="mx-auto max-w-md p-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Medical RAG Admin</h1>
          <p className="mt-2 text-sm text-slate-500">Your signed-in admin account is required to manage RAG.</p>
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            Your admin session is missing. Please sign in again.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Medical RAG Admin</h1>
          <p className="mt-1 text-sm text-slate-500">Manage availability and monitor request latency.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadDashboard} disabled={loading} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-50">
            Refresh
          </button>
        </div>
      </header>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">Global RAG status</p>
            <p className="mt-1 text-xs text-slate-500">
              State storage: {storage === "mongodb" ? "MongoDB" : storage === "memory" ? "In-memory (resets on restart)" : loading ? "Checking..." : "Unavailable"}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${enabled === null ? "bg-slate-300" : enabled ? "bg-emerald-500" : "bg-red-500"}`} />
              <span className="text-xl font-semibold text-slate-900">
                {enabled === null ? loading ? "Loading" : "Unavailable" : enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {enabled === null
                ? "Checking RAG availability."
                : enabled
                  ? "Chat, retrieval, document listing and PDF ingestion endpoints are available."
                  : "New chat, retrieval, document listing and ingestion requests are blocked."}
            </p>
          </div>
          <button
            onClick={toggleRag}
            disabled={loading || enabled === null}
            className={`rounded-xl px-5 py-3 font-semibold text-white disabled:opacity-50 ${enabled ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}`}
          >
            {loading ? "Updating..." : enabled === null ? "Unavailable" : enabled ? "Disable RAG" : "Enable RAG"}
          </button>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Performance overview</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Total requests" value={requestCount} />
          <MetricCard label="Successful requests" value={summary?.successful ?? 0} />
          <MetricCard label="Average retrieval latency" value={summary?.avg_retrieval_ms == null ? null : Math.round(summary.avg_retrieval_ms)} suffix=" ms" />
          <MetricCard label="Average total latency" value={averageTotal} suffix=" ms" />
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Total request latency</h2>
          <span className="text-xs text-slate-500">{points.length} recent records</span>
        </div>
        <LatencyChart points={points} />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="font-semibold text-slate-900">Recent requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Endpoint</th>
                <th className="px-4 py-3">Retrieval</th>
                <th className="px-4 py-3">Generation</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {points.slice().reverse().slice(0, 12).map((point, index) => (
                <tr key={`${point.timestamp}-${index}`}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{new Date(point.timestamp).toLocaleString()}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{point.endpoint}</td>
                  <td className="px-4 py-3">{point.retrieval_latency_ms == null ? "—" : `${Math.round(point.retrieval_latency_ms)} ms`}</td>
                  <td className="px-4 py-3">{point.generation_latency_ms == null ? "—" : `${Math.round(point.generation_latency_ms)} ms`}</td>
                  <td className="px-4 py-3">{point.total_latency_ms == null ? "—" : `${Math.round(point.total_latency_ms)} ms`}</td>
                  <td className="px-4 py-3">
                    <span className={point.success ? "text-emerald-700" : "text-red-700"}>{point.success ? "Success" : "Failed"}</span>
                  </td>
                </tr>
              ))}
              {points.length === 0 && (
                <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-500">No RAG metrics have been recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
