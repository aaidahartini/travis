import { useState } from "react";
import { ref, set, update, remove } from "firebase/database";
import { db } from "../../firebase";
import { useDb } from "../../hooks/useDb";

const INVALID_KEY = /[.#$[\]/\s]/; 
const inputCls =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800";

export default function ManageTable({
  title, singular, path, idLabel, fields,
  defaults = {}, readOnly = false, beforeDelete,
}) {
  const { data, loading, error } = useDb(path);
  const [form, setForm] = useState(null); // null = closed, else { mode, id, values }
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = Object.entries(data || {});

  function openForm(mode, id = "", row = {}) {
    setFormError("");
    setForm({
      mode,
      id,
      values: Object.fromEntries(fields.map((f) => [f.key, row[f.key] ?? ""])),
    });
  }

  function setValue(key, value) {
    setForm((f) => ({ ...f, values: { ...f.values, [key]: value } }));
  }

  async function handleSave(e) {
    e.preventDefault();
    const id = form.id.trim();

    if (!id || INVALID_KEY.test(id)) {
      return setFormError(`${idLabel} is required and cannot contain spaces or . # $ [ ] /`);
    }
    if (form.mode === "add" && data?.[id]) {
      return setFormError(`${idLabel} "${id}" already exists.`);
    }

    const payload = {};
    for (const f of fields) {
      let v = form.values[f.key];
      if (typeof v === "string") v = v.trim();
      if (f.required && v === "") return setFormError(`${f.label} is required.`);
      if (f.type === "number") {
        v = Number(v);
        if (!Number.isFinite(v) || v <= 0) {
          return setFormError(`${f.label} must be a number above 0.`);
        }
      }
      payload[f.key] = v;
    }

    setBusy(true);
    try {
      if (form.mode === "add") {
        await set(ref(db, `${path}/${id}`), { ...defaults, ...payload }); // create
      } else {
        await update(ref(db, `${path}/${id}`), payload); // change only these fields
      }
      setForm(null);
    } catch (err) {
      setFormError(err.message); // e.g. PERMISSION_DENIED if the rules block you
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    const blocked = beforeDelete?.(id);
    if (blocked) return window.alert(blocked);
    if (!window.confirm(`Remove "${id}"? This cannot be undone.`)) return;
    try {
      await remove(ref(db, `${path}/${id}`));
    } catch (err) {
      window.alert(err.message);
    }
  }

  function display(field, value) {
    if (field.type === "select") {
      return field.options.find((o) => o.value === value)?.label ?? value ?? "—";
    }
    return value === undefined || value === "" ? "—" : value;
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{title}</h2>
        {!readOnly && (
          <button
            onClick={() => openForm("add")}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Add {singular}
          </button>
        )}
      </div>

      {loading && <p className="text-sm text-slate-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">{idLabel}</th>
              {fields.map((f) => <th key={f.key} className="px-4 py-3">{f.label}</th>)}
              {!readOnly && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && !loading && (
              <tr>
                <td colSpan={fields.length + 2} className="px-4 py-6 text-center text-slate-500">
                  Nothing here yet.
                </td>
              </tr>
            )}
            {rows.map(([id, row]) => (
              <tr key={id} className="border-t border-slate-200 dark:border-slate-700">
                <td className="px-4 py-3 font-mono">{id}</td>
                {fields.map((f) => <td key={f.key} className="px-4 py-3">{display(f, row[f.key])}</td>)}
                {!readOnly && (
                  <td className="space-x-3 px-4 py-3 text-right">
                    <button onClick={() => openForm("edit", id, row)} className="font-medium text-blue-600 hover:underline">Edit</button>
                    <button onClick={() => handleDelete(id)} className="font-medium text-red-600 hover:underline">Remove</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSave} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900">
            <h3 className="text-lg font-bold">
              {form.mode === "add" ? `Add ${singular}` : `Edit ${form.id}`}
            </h3>

            <label className="block text-sm font-medium">
              {idLabel}
              <input
                className={inputCls}
                value={form.id}
                disabled={form.mode === "edit"} // the ID is the database key, so it cannot change
                onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
              />
            </label>

            {fields.map((f) => (
              <label key={f.key} className="block text-sm font-medium">
                {f.label}
                {f.type === "select" ? (
                  <select className={inputCls} value={form.values[f.key]} onChange={(e) => setValue(f.key, e.target.value)}>
                    <option value="">— choose —</option>
                    {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input
                    className={inputCls}
                    type={f.type === "number" ? "number" : "text"}
                    value={form.values[f.key]}
                    onChange={(e) => setValue(f.key, e.target.value)}
                  />
                )}
              </label>
            ))}

            {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="rounded-md px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}