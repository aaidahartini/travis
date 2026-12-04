import { useEffect, useState } from "react";
import { ref, set } from "firebase/database";
import { db } from "../../firebase";
import { useDb } from "../../hooks/useDb";
import { DEFAULT_THRESHOLD, buildThresholds } from "../../utils/congestion";

const LEVELS = [
  { key: "free_flow", label: "Free Flow", dot: "bg-green-500" },
  { key: "moderate_flow", label: "Moderate", dot: "bg-yellow-500" },
  { key: "heavy_flow", label: "Heavy", dot: "bg-red-500" },
];

export default function Thresholds({ readOnly = false }) {
  const { data, loading } = useDb("thresholds");
  // Kept as text so the admin can clear the box while typing
  const [freeMax, setFreeMax] = useState(String(DEFAULT_THRESHOLD.free_flow.max));
  const [modMax, setModMax] = useState(String(DEFAULT_THRESHOLD.moderate.max));
  const [message, setMessage] = useState(null);

  // When the saved values load (or change), fill the form with them
  useEffect(() => {
    const t = data || DEFAULT_THRESHOLD;
    setFreeMax(String(t.free_flow.max));
    setModMax(String(t.moderate.max));
  }, [data]);

  const f = Number(freeMax);
  const m = Number(modMax);

  const problem =
    !Number.isInteger(f) || !Number.isInteger(m) ? "Enter whole numbers only."
    : f < 1 ? "Free Flow must end at 1 or higher."
    : m <= f ? "Moderate must end higher than Free Flow."
    : m > 99 ? "Moderate must end at 99 or lower so Heavy has a range."
    : null;

  const preview = problem ? null : buildThresholds(f, m);

  async function handleSave() {
    if (problem) return;
    try {
      await set(ref(db, "thresholds"), preview);
      setMessage({ ok: true, text: "Thresholds saved." });
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    }
  }

  // Reset only refills the form with the MHCM defaults; press Save to apply them
  function handleReset() {
    setFreeMax(String(DEFAULT_THRESHOLD.free_flow.max));
    setModMax(String(DEFAULT_THRESHOLD.moderate.max));
    setMessage(null);
  }

  const cell = "rounded-md border border-slate-300 bg-white px-3 py-2 w-24 text-sm dark:border-slate-600 dark:bg-slate-800 disabled:opacity-60";

  return (
    <div className="max-w-2xl">
      <h2 className="mb-1 text-xl font-bold">Congestion Thresholds</h2>
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        Congestion % = (vehicle count ÷ max capacity) × 100. The ranges below turn that percentage into a status.
      </p>
      {loading && <p className="text-sm text-slate-500">Loading…</p>}

      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
            <tr><th className="py-2">Level</th><th>Min (%)</th><th>Max (%)</th></tr>
          </thead>
          <tbody>
            {LEVELS.map((lvl) => (
              <tr key={lvl.key} className="border-t border-slate-200 dark:border-slate-700">
                <td className="py-3">
                  <span className={`mr-2 inline-block h-3 w-3 rounded-full ${lvl.dot}`} />
                  {lvl.label}
                </td>
                <td>{preview ? preview[lvl.key].min : "—"}</td>
                <td>
                  {lvl.key === "free_flow" && (
                    <input className={cell} value={freeMax} disabled={readOnly} onChange={(e) => setFreeMax(e.target.value)} />
                  )}
                  {lvl.key === "moderate" && (
                    <input className={cell} value={modMax} disabled={readOnly} onChange={(e) => setModMax(e.target.value)} />
                  )}
                  {lvl.key === "heavy" && <span>100</span>}
                </td> 
              </tr>
            ))}
          </tbody>
        </table>

        {problem && <p role="alert" className="mt-3 text-sm text-red-600">{problem}</p>}
        {message && (
          <p className={`mt-3 text-sm ${message.ok ? "text-green-600" : "text-red-600"}`}>{message.text}</p>
        )}

        {!readOnly && (
          <div className="mt-4 flex gap-2">
            <button onClick={handleSave} disabled={Boolean(problem)} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
              Save
            </button>
            <button onClick={handleReset} className="rounded-md border border-slate-300 px-4 py-2 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">
              Reset to default
            </button>
          </div>
        )}
      </div>
    </div>
  );
}