import { useEffect, useState } from "react";
import { ref, set } from "firebase/database";
import { db } from "../../firebase";
import useDb from "../../hooks/useDb";
import { DEFAULT_THRESHOLDS, buildThresholds, getColor } from "../../utils/congestion";

export default function Thresholds({ readOnly = false }) {
  const { data, loading, error } = useDb("thresholds"); // null if node doesn't exist yet
  const [freeMax, setFreeMax] = useState(39);
  const [modMax, setModMax] = useState(74);
  const [msg, setMsg] = useState(null);

  // When Firebase data arrives (or doesn't exist), fill the form.
  useEffect(() => {
    const t = data || DEFAULT_THRESHOLDS;
    setFreeMax(t.free_flow.max);
    setModMax(t.moderate.max);
  }, [data]);

  // Only the two upper limits are typed in; the minimums are derived,
  // so ranges can never overlap or leave a gap.
  const valid = Number.isInteger(freeMax) && Number.isInteger(modMax)
    && freeMax >= 1 && modMax > freeMax && modMax <= 99;
  const preview = buildThresholds(freeMax, modMax);

  const save = async () => {
    if (!valid) return;
    try {
      await set(ref(db, "thresholds"), preview); // creates the node if missing
      setMsg({ ok: true, text: "Thresholds saved." });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    }
  };

  // Reset only refills the form; the admin still has to press Save.
  const reset = () => {
    setFreeMax(DEFAULT_THRESHOLDS.free_flow.max);
    setModMax(DEFAULT_THRESHOLDS.moderate.max);
    setMsg(null);
  };

  if (loading) return <p>Loading thresholds…</p>;
  if (error) return <p className="text-red-600">Cannot read thresholds: {error.message}</p>;

  const rows = [
    { key: "free_flow", label: "Free Flow" },
    { key: "moderate",  label: "Moderate" },
    { key: "heavy",     label: "Heavy" },
  ];

  const input = "w-24 rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-700";

  return (
    <div className="max-w-xl space-y-4">
      <h2 className="text-xl font-bold">Congestion Thresholds</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Congestion % = vehicle count ÷ max capacity × 100. These limits decide the status label and colour.
      </p>

      <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        {rows.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <span className="h-3 w-3 rounded-full" style={{ background: getColor(preview[key].min, preview) }} />
              {label}
            </span>
            <span className="text-sm tabular-nums">{preview[key].min}% – {preview[key].max}%</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <label className="text-sm">Free Flow up to (%)
          <input type="number" className={input} value={freeMax} disabled={readOnly}
            onChange={(e) => setFreeMax(Number(e.target.value))} />
        </label>
        <label className="text-sm">Moderate up to (%)
          <input type="number" className={input} value={modMax} disabled={readOnly}
            onChange={(e) => setModMax(Number(e.target.value))} />
        </label>
      </div>

      {!valid && <p className="text-sm text-red-600">Moderate limit must be higher than Free Flow, and below 100.</p>}
      {msg && <p className={`text-sm ${msg.ok ? "text-green-600" : "text-red-600"}`}>{msg.text}</p>}

      {!readOnly && (
        <div className="flex gap-2">
          <button onClick={save} disabled={!valid}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-40">Save Changes</button>
          <button onClick={reset}
            className="rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600">Reset</button>
        </div>
      )}
    </div>
  );
}