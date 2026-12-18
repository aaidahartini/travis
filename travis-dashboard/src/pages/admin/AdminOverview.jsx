// src/pages/admin/AdminOverview.jsx
import { Radio, AlertTriangle, MapPin, Activity } from "lucide-react";
import PageHeader from "../../components/admin/PageHeader";
import CongestionBar from "../../components/admin/CongestionBar";
import { mockLocations, mockSensors, ONLINE_LIMIT_SEC } from "../../data/mockAdmin";
import { calcFlow, getStatus, getColor } from "../../utils/congestion";

function Stat({ label, value, icon: Icon, danger }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-start justify-between text-sm text-gray-500 dark:text-gray-400">
        <span>{label}</span>
        <Icon size={18} />
      </div>
      <p className={`mt-3 text-3xl font-bold ${danger ? "text-red-600" : ""}`}>{value}</p>
    </div>
  );
}

export default function AdminOverview() {
  // Online/offline is derived from how old the last reading is.
  const online = mockSensors.filter((s) => s.lastReadingSec < ONLINE_LIMIT_SEC).length;
  const offline = mockSensors.length - online;  

  // Congestion % and status are derived from count and capacity, never typed in.
  const rows = mockLocations.map((l) => {
    const pct = calcFlow(l.vehicles, l.capacity);
    return { ...l, pct, status: getStatus(pct), color: getColor(pct) };
  });
  const critical = rows.filter((r) => r.status === "Heavy").length;

  return (
    <div>
      <PageHeader title="Admin Overview" subtitle="System health and live congestion summary." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sensor Nodes Online" value={`${online}/${mockSensors.length}`} icon={Radio} />
        <Stat label="Offline Sensors" value={offline} icon={AlertTriangle} danger={offline > 0} />
        <Stat label="Monitored Locations" value={rows.length} icon={MapPin} />
        <Stat label="Critical Areas" value={critical} icon={Activity} danger={critical > 0} />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <h3 className="mb-4 font-semibold">Live Location Status</h3>
        <ul className="space-y-4">
          {rows.map((r) => (
            <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[2fr_80px_3fr_150px]">
              <span className="flex items-center gap-2 font-semibold">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: r.color }} />
                {r.name}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">{r.vehicles} veh</span>
              <div className="col-span-2 md:col-span-1"><CongestionBar pct={r.pct} color={r.color} /></div>
              <span className="text-right text-sm font-semibold" style={{ color: r.color }}>
                {r.pct}% · {r.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}