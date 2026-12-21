import { Radio, AlertTriangle, MapPin, Activity } from "lucide-react";
import PageHeader from "../../components/admin/PageHeader";
import CongestionBar from "../../components/admin/CongestionBar";
import useTrafficData from "../../hooks/useTrafficData";

function Stat({ label, value, icon: Icon, danger }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-start justify-between text-sm text-gray-500 dark:text-gray-400">
        <span>{label}</span><Icon size={18} />
      </div>
      <p className={`mt-3 text-3xl font-bold ${danger ? "text-red-600" : ""}`}>{value}</p>
    </div>
  );
}

export default function AdminOverview() {
  const { locations, sensors, loading, error } = useTrafficData();

  // Only devices that send data count as "online/offline" (an LCD never reports)
  const monitored = sensors.filter((s) => s.reports);
  const online = monitored.filter((s) => s.online).length;
  const critical = locations.filter((l) => l.status === "Heavy").length;

  return (
    <div>
      <PageHeader title="Admin Overview" subtitle="System health and live congestion summary." />
      {loading && <p>Loading…</p>}
      {error && <p className="text-red-600">Cannot read data: {error.message}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sensor Nodes Online" value={`${online}/${monitored.length}`} icon={Radio} />
        <Stat label="Offline Sensors" value={monitored.length - online} icon={AlertTriangle} danger={monitored.length - online > 0} />
        <Stat label="Monitored Locations" value={locations.length} icon={MapPin} />
        <Stat label="Critical Areas" value={critical} icon={Activity} danger={critical > 0} />
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <h3 className="mb-4 font-semibold">Live Location Status</h3>
        {locations.length === 0 && <p className="text-sm text-gray-500">No locations registered yet.</p>}
        <ul className="space-y-4">
          {locations.map((l) => (
            <li key={l.code} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[2fr_80px_3fr_150px]">
              <span className="flex items-center gap-2 font-semibold">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: l.color }} />
                {l.name}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">{l.hasData ? `${l.vehicles} veh` : "—"}</span>
              <div className="col-span-2 md:col-span-1"><CongestionBar pct={l.pct} color={l.color} /></div>
              <span className="text-right text-sm font-semibold" style={{ color: l.color }}>
                {l.hasData ? `${l.pct}% · ${l.status}` : "No data"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}