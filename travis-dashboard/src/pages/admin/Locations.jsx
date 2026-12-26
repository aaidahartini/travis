import { useState } from "react";
import { ref, set, update, remove } from "firebase/database";
import { db } from "../../firebase";
import PageHeader from "../../components/admin/PageHeader";
import CongestionBar from "../../components/admin/CongestionBar";
import Modal from "../../components/admin/Modal";
import { inputCls, primaryBtn, ghostBtn, tableWrap, th, td } from "../../components/admin/userInterface";
import useTrafficData from "../../hooks/useTrafficData";
import { suggestCode } from "../../data/device";
import { MessageDialog, ConfirmDialog } from "../../components/admin/Dialogs";

function LocationForm({ initial, takenCodes, onClose }) {
  const editing = !!initial;
  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState(initial?.code ?? "");
  const [codeTouched, setCodeTouched] = useState(false);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [lat, setLat] = useState(initial?.latitude ?? "");
  const [lng, setLng] = useState(initial?.longitude ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  

  // While adding, keep suggesting an ID from the name until the admin types their own.
  const onName = (v) => {
    setName(v);
    if (!editing && !codeTouched) setCode(suggestCode(v, takenCodes));
  };

  const submit = async (e) => {
    e.preventDefault();
    const latN = Number(lat);
    const lngN = Number(lng);
    if (!name.trim()) return setError("Location name is required.");
    if (!/^[A-Z0-9]{1,4}$/.test(code)) return setError("ID must be 1–4 letters or numbers.");
    if (!editing && takenCodes.includes(code)) return setError(`ID "${code}" is already used.`);
    if (lat === "" || Number.isNaN(latN) || latN < -90 || latN > 90) return setError("Latitude must be a number between -90 and 90.");
    if (lng === "" || Number.isNaN(lngN) || lngN < -180 || lngN > 180) return setError("Longitude must be a number between -180 and 180.");

    setSaving(true);
    const data = { name: name.trim(), description: description.trim(), latitude: latN, longitude: lngN };
    try {
      if (editing) await update(ref(db, `route_segments/${code}`), data);
      else await set(ref(db, `route_segments/${code}`), { ...data, created_at: Date.now() });
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm font-medium">Location name
        <input className={inputCls} value={name} onChange={(e) => onName(e.target.value)} placeholder="e.g. Canselori Junction" />
      </label>
      <label className="block text-sm font-medium">Location ID
        <input className={`${inputCls} uppercase`} value={code} disabled={editing} maxLength={4}
          onChange={(e) => { setCodeTouched(true); setCode(e.target.value.toUpperCase()); }} />
        <span className="text-xs text-gray-500">Used in device IDs, e.g. ESP32-{code || "C"}-A. Cannot be changed later.</span>
      </label>
      <label className="block text-sm font-medium">Description (optional)
        <input className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">Latitude
          <input className={inputCls} value={lat} onChange={(e) => setLat(e.target.value)} placeholder="e.g. 1.4655" />
        </label>
        <label className="block text-sm font-medium">Longitude
          <input className={inputCls} value={lng} onChange={(e) => setLng(e.target.value)} placeholder="e.g. 110.4290" />
        </label>
      </div>
      <p className="text-xs text-gray-500">Tip: in Google Maps, right-click the spot and click the coordinates to copy them.</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className={ghostBtn}>Cancel</button>
        <button type="submit" disabled={saving} className={primaryBtn}>{editing ? "Save changes" : "Add location"}</button>
      </div>
    </form>
  );
}

export default function Locations() {
  const { locations, sensors, loading, error } = useTrafficData();
  const [modal, setModal] = useState(null); // null = closed, { loc: null } = add, { loc } = edit
  const [ dialog, setDialog ] = useState(null);
  
  const askRemove = (l) => {
    const used =  sensors.filter((s) => s.segment_id === l.code).length;
    if (used > 0) {
      setDialog({
        type: "info",
        title: "Cannot remove location",
        message: `${l.name} still has ${used} device(s). Remove them in Sensor Nodes first.`,
      });
    } else {
      setDialog({
        type: "confirm", 
        title: "Remove location?", 
        message: `Are you sure you want to remove ${l.name}? This cannot be undone.`,
        code: l.code,
        name: l.name,
      });
    }
  } 

  const doRemove = async () => {
    const { code, name } = dialog
    try {
      await remove(ref(db, `route_segments/${code}`));
      setDialog(null);
    } catch (err) {
      setDialog({type: "info", title: "Error removing location", message: `${name}: ${err.message}`});
    }
  };

  return (
    <div>
      <PageHeader title="Monitored Locations" subtitle="Roads and areas tracked by TRAVIS sensor nodes.">
        <button onClick={() => setModal({ loc: null })} className={primaryBtn}>Add Location</button>
      </PageHeader>

      {loading && <p>Loading…</p>}
      {error && <p className="text-red-600">Cannot read locations: {error.message}</p>}

      <div className={tableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className={th}>ID</th><th className={th}>Location</th><th className={th}>Vehicles</th>
              <th className={th}>Congestion</th><th className={th}>Status</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {locations.map((l) => (
              <tr key={l.code} className="border-t border-gray-100 dark:border-gray-700">
                <td className={td}>
                  <span className="rounded-md bg-gray-100 px-2 py-1 font-mono text-xs font-bold dark:bg-gray-700">{l.code}</span>
                </td>
                <td className={td}>
                  <p className="font-semibold">{l.name}</p>
                  <p className="text-xs text-gray-500">{l.latitude}, {l.longitude}</p>
                </td>
                <td className={td}>{l.hasData ? l.vehicles : "—"}</td>
                <td className={td}>
                  <div className="flex min-w-[160px] items-center gap-3">
                    <div className="flex-1"><CongestionBar pct={l.pct} color={l.color} /></div>
                    <span className="w-10 tabular-nums">{l.hasData ? `${l.pct}%` : "—"}</span>
                  </div>
                </td>
                <td className={`${td} font-semibold`} style={{ color: l.color }}>{l.status}</td>
                <td className={`${td} space-x-3 text-right font-semibold`}>
                  <button onClick={() => setModal({ loc: l })}>Edit</button>
                  <button onClick={() => askRemove(l)}>Remove</button>
                </td>
              </tr>
            ))}
            {!loading && locations.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No locations yet. Press “Add Location” to register one.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal.loc ? "Edit location" : "Add location"} onClose={() => setModal(null)}>
          <LocationForm initial={modal.loc} takenCodes={locations.map((l) => l.code)} onClose={() => setModal(null)} />
        </Modal>
      )}
      {dialog?.type === "info" && (
        <MessageDialog title={dialog.title} message={dialog.message} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === "confirm" && (
        <ConfirmDialog 
        title={dialog.title} 
        message= {dialog.message}
        confirmLabel="Remove" 
        onConfirm={doRemove} 
        onClose={() => setDialog(null)} />
      )}
    </div>
  );
}