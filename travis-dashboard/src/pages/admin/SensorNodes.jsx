import { useState } from "react";
import { ref, set, update, remove } from "firebase/database";
import { db } from "../../firebase";
import PageHeader from "../../components/admin/PageHeader";
import Modal from "../../components/admin/Modal";
import { inputCls, primaryBtn, ghostBtn, dangerBtn, tableWrap, th, td } from "../../components/admin/userInterface";
import useTrafficData, { formatAgo } from "../../hooks/useTrafficData";
import { DEVICE_TYPES, nextNodeId } from "../../data/device";

const badge = {
  Online: "bg-green-600", Offline: "bg-red-600", Waiting: "bg-gray-400", "N/A": "bg-gray-400",
};

function AddSensorForm({ locations, sensors, onClose }) {
  const [segment, setSegment] = useState(locations[0]?.code ?? "");
  const [type, setType] = useState("esp32");
  const [cap, setCap] = useState(20);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // The ID is generated, never typed: PREFIX-LOCATION-LETTER
  const nodeId = segment ? nextNodeId(type, segment, sensors.map((s) => s.id)) : null;

  const submit = async (e) => {
    e.preventDefault();
    if (!segment) return setError("Choose a location first.");
    if (!nodeId) return setError("All IDs for this type and location are used.");
    if (type === "ultrasonic" && !(Number(cap) > 0)) return setError("Max capacity must be more than 0.");
    setSaving(true);
    const data = { segment_id: segment, type, created_at: Date.now() };
    if (type === "ultrasonic") data.max_capacity = Number(cap);
    try {
      await set(ref(db, `sensors/${nodeId}`), data);
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {locations.length === 0 && (
        <p className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200">
          No locations registered yet. Add a location first in Locations.
        </p>
      )}
      <label className="block text-sm font-medium">Location
        <select className={inputCls} value={segment} onChange={(e) => setSegment(e.target.value)} disabled={locations.length === 0}>
          {locations.map((l) => <option key={l.code} value={l.code}>{l.code} — {l.name}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">Device type
        <select className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
          {DEVICE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </label>
      {type === "ultrasonic" && (
        <label className="block text-sm font-medium">Max capacity (vehicles per minute)
          <input type="number" min="1" className={inputCls} value={cap} onChange={(e) => setCap(e.target.value)} />
        </label>
      )}
      <div className="rounded-lg bg-gray-100 p-3 text-sm dark:bg-gray-700">
        Node ID (automatic): <span className="font-mono font-bold">{nodeId ?? "—"}</span>
      </div>
      <p className="text-xs text-gray-500">Last reading, battery, signal and status are filled in automatically once the node is online.</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className={ghostBtn}>Cancel</button>
        <button type="submit" disabled={saving || !nodeId} className={primaryBtn}>Add device</button>
      </div>
    </form>
  );
}

function ConfigureForm({ sensor, locationName, onClose }) {
  const [cap, setCap] = useState(sensor.max_capacity ?? 20);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  const friendly = (err) =>
    err.message.includes("PERMISSION_DENIED")
      ? "Permission denied by the Firebase rules. Check that 'sensors' and 'latest' allow admin writes."
      : err.message;

  const save = async () => {
    if (!(Number(cap) > 0)) return setError("Max capacity must be more than 0.");
    try {
      await update(ref(db, `sensors/${sensor.id}`), { max_capacity: Number(cap) });
      onClose();
    } catch (err) {
      setError(friendly(err));
    }
  };

  const removeIt = async () => {
    try {
      await remove(ref(db, `sensors/${sensor.id}`));
    }catch (err){
      setConfirming(false);
      return setError(`Could not remove the device (sensors): ${err.message}`);
    }
    try{
      await remove(ref(db, `latest/${sensor.id}`));
    } catch (err){
      console.warn("latest cleanup failed", err);
    }
    onClose();
  };

  if (confirming) {
    return (
      <div className="space-y-4 text-sm">
        <p>Remove <span className="font-mono font-bold">{sensor.id}</span>? Its latest reading is deleted too.</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setConfirming(false)} className={ghostBtn}>Cancel</button>
          <button onClick={removeIt} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Remove</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-sm">
      <p>Node ID: <span className="font-mono font-bold">{sensor.id}</span></p>
      <p>Type: {sensor.typeLabel}</p>
      <p>Location: {locationName}</p>
      {sensor.type === "ultrasonic" && (
        <label className="block font-medium">Max capacity (vehicles per minute)
          <input type="number" min="1" className={inputCls} value={cap} onChange={(e) => setCap(e.target.value)} />
        </label>
      )}
      {error && <p className="text-red-600">{error}</p>}
      <div className="flex justify-between pt-2">
        <button onClick={() => setConfirming(true)} className={dangerBtn}>Remove device</button>
        <div className="flex gap-2">
          <button onClick={onClose} className={ghostBtn}>Close</button>
          {sensor.type === "ultrasonic" && <button onClick={save} className={primaryBtn}>Save</button>}
        </div>
      </div>
    </div>
  );
}

export default function SensorNodes() {
  const { locations, sensors, loading, error } = useTrafficData();
  const [modal, setModal] = useState(null); // null | { sensor: null } (add) | { sensor } (configure)
  const nameOf = (code) => locations.find((l) => l.code === code)?.name ?? "Unassigned";

  // Development only: fake readings so the screens have data before the ESP32 exists
  const simulate = async () => {
    const now = Math.floor(Date.now() / 1000);
    const updates = {};
    sensors.filter((s) => s.reports).forEach((s) => {
      updates[`latest/${s.id}`] = {
        vehicle_count: Math.floor(Math.random() * (Number(s.max_capacity) || 20)),
        timestamp: now,
        battery: 60 + Math.floor(Math.random() * 40),
        rssi: -50 - Math.floor(Math.random() * 30),
      };
    });
    await update(ref(db), updates);
  };

  return (
    <div>
      <PageHeader title="Sensor Nodes" subtitle="ESP32 and HC-SR04 devices in the prototype.">
        <div className="flex gap-2">
          {process.env.NODE_ENV === "development" && (
            <button onClick={simulate} className={ghostBtn}>Simulate readings</button>
          )}
          <button onClick={() => setModal({ sensor: null })} className={primaryBtn}>Add Sensor</button>
        </div>
      </PageHeader>

      {loading && <p>Loading…</p>}
      {error && <p className="text-red-600">Cannot read sensors: {error.message}</p>}

      <div className={tableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className={th}>Node ID</th><th className={th}>Type</th><th className={th}>Location</th>
              <th className={th}>Last Reading</th><th className={th}>Battery</th><th className={th}>Signal</th>
              <th className={th}>Status</th><th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sensors.map((s) => (
              <tr key={s.id} className="border-t border-gray-100 dark:border-gray-700">
                <td className={`${td} font-mono text-xs`}>{s.id}</td>
                <td className={td}>{s.typeLabel}</td>
                <td className={td}>{nameOf(s.segment_id)}</td>
                <td className={`${td} text-gray-500 dark:text-gray-400`}>{formatAgo(s.ago)}</td>
                <td className={`${td} ${s.battery !== null && s.battery < 20 ? "font-semibold text-red-600" : ""}`}>
                  {s.battery !== null ? `${s.battery}%` : "—"}
                </td>
                <td className={td}>{s.signal}</td>
                <td className={td}>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${badge[s.status]}`}>{s.status}</span>
                </td>
                <td className={`${td} text-right font-semibold`}>
                  <button onClick={() => setModal({ sensor: s })}>Configure</button>
                </td>
              </tr>
            ))}
            {!loading && sensors.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No devices yet. Register a location, then press “Add Sensor”.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal.sensor ? "Configure device" : "Add device"} onClose={() => setModal(null)}>
          {modal.sensor ? (
            <ConfigureForm sensor={modal.sensor} locationName={nameOf(modal.sensor.segment_id)} onClose={() => setModal(null)} />
          ) : (
            <AddSensorForm locations={locations} sensors={sensors} onClose={() => setModal(null)} />
          )}
        </Modal>
      )}
    </div>
  );
}