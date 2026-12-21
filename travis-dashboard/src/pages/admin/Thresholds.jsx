import { useEffect, useState } from "react";
import { ref, set } from "firebase/database";
import { db } from "../../firebase";
import useDb from "../../hooks/useDb";
import PageHeader from "../../components/admin/PageHeader";
import { inputCls, primaryBtn, ghostBtn } from "../../components/admin/userInterface";
import { DEFAULT_THRESHOLDS, buildThresholds, getColor } from "../../utils/congestion";

const rows = [
  { key: "free_flow", label: "Free Flow / Light" },
  { key: "moderate",  label: "Moderate Traffic" },
  { key: "heavy",     label: "Heavy Traffic" },
];

export default function Thresholds({ readOnly = false }) {
  const { data, loading, error } = useDb("thresholds"); // null if the node doesn't exist yet
  const [freeMax, setFreeMax] = useState(39);
  const [modMax, setModMax] = useState(74);
  const [msg, setMsg] = useState(null);

  // When Firebase data arrives (or is missing), fill the form
  useEffect(() => {
    const t = data || DEFAULT_THRESHOLDS;
    setFreeMax(t.free_flow.max);
    setModMax(t.moderate.max);
  }, [data]);

  const valid = Number.isInteger(freeMax) && Number.isInteger(modMax)
    && freeMax >= 1 && modMax > freeMax && modMax <= 99;
  const preview = buildThresholds(freeMax, modMax);

  const maxFields = {
    free_flow: { value: freeMax, set: setFreeMax },
    moderate:  { value: modMax,  set: setModMax },
    heavy: null, // always 100
  };

  const save = async () => {
    if (!valid) return;
    try {
      await set(ref(db, "thresholds"), preview);
      setMsg({ ok: true, text: "Thresholds saved." });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    }
  };
  const reset = () => {
    setFreeMax(DEFAULT_THRESHOLDS.free_flow.max);
    setModMax(DEFAULT_THRESHOLDS.moderate.max);
    setMsg(null);
  };

  if (loading) return <p>Loading thresholds…</p>;
  if (error) return <p className="text-red-600">Cannot read thresholds: {error.message}</p>;

  return (
    <div className="max-w-3xl">
      <PageHeader title="Congestion Thresholds"
        subtitle="Define the congestion percentage ranges that classify traffic as Free Flow, Moderate, or Heavy." />

      <div className="space-y-4">
        {rows.map(({ key, label }) => {
          const ed = maxFields[key];
          return (
            <div key={key} className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-3 flex items-center gap-2 font-semibold">
                <span className="h-3 w-3 rounded-full" style={{ background: getColor(preview[key].min, preview) }} />
                {label}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Minimum (%)
                  <input type="number" className={`${inputCls} opacity-60`} value={preview[key].min} disabled />
                </label>
                <label className="text-sm font-medium">Maximum (%)
                  <input type="number" className={inputCls}
                    value={ed ? ed.value : 100}
                    disabled={readOnly || !ed}
                    onChange={(e) => ed.set(Number(e.target.value))} />
                </label>
              </div>
            </div>
          );
        })}
      </div>

      {!valid && <p className="mt-3 text-sm text-red-600">Moderate maximum must be higher than Free Flow maximum, and below 100.</p>}
      {msg && <p className={`mt-3 text-sm ${msg.ok ? "text-green-600" : "text-red-600"}`}>{msg.text}</p>}

      {!readOnly && (
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={reset} className={ghostBtn}>Reset</button>
          <button onClick={save} disabled={!valid} className={primaryBtn}>Save Changes</button>
        </div>
      )}
    </div>
  );
}