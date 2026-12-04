import { useEffect, useState } from "react";
import { useDb } from "../../hooks/useDb";
import SummaryCard from "../../components/common/SummaryCard";
import { calcFlow, getStatus, getColor } from "../../utils/congestion";

const ONLINE_WITHIN_SEC = 180; // no reading for 3 minutes = offline (nodes send every 1 minute)

export default function AdminOverview() {
  const { data: sensors } = useDb("sensors");
  const { data: segments } = useDb("route_segments");
  const { data: latest } = useDb("latest");
  const { data: thresholds } = useDb("thresholds");

  // Re-check "online" every 15 s even if no new data arrives
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 15000);
    return () => clearInterval(id);
  }, []);

  const t = thresholds ?? undefined; // undefined falls back to the defaults

  const rows = Object.entries(sensors || {}).map(([id, s]) => {
    const reading = latest?.[id];
    const online = Boolean(reading) && nowSec - reading.timestamp < ONLINE_WITHIN_SEC;
    const congestion = reading ? calcFlow(reading.vehicle_count, s.max_capacity) : null;
    return {
      id,
      location: segments?.[s.segment_id]?.name ?? "Unassigned",
      online,
      count: reading?.vehicle_count ?? "—",
      congestion,
      status: congestion === null ? null : getStatus(congestion, t),
      color: congestion === null ? null : getColor(congestion, t),
      updated: reading ? new Date(reading.timestamp * 1000).toLocaleTimeString() : "—",
    };
  });

  const onlineCount = rows.filter((r) => r.online).length;
  const critical = rows.filter((r) => r.online && r.status === "Heavy").length;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Overview</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Sensors (total)" value={rows.length} />
        <SummaryCard title="Sensors online" value={`${onlineCount} / ${rows.length}`} />
        <SummaryCard title="Monitored locations" value={Object.keys(segments || {}).length} />
        <SummaryCard title="Critical locations" value={critical} />
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Sensor</th>
              <th className="px-4 py-3">Vehicles</th>
              <th className="px-4 py-3">Congestion</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last update</th>
              <th className="px-4 py-3">Node</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-slate-200 dark:border-slate-700">
                <td className="px-4 py-3">{r.location}</td>
                <td className="px-4 py-3 font-mono">{r.id}</td>
                <td className="px-4 py-3">{r.count}</td>
                <td className="px-4 py-3">{r.congestion === null ? "—" : `${r.congestion}%`}</td>
                <td className="px-4 py-3 font-semibold" style={{ color: r.color ?? undefined }}>{r.status ?? "No data"}</td>
                <td className="px-4 py-3">{r.updated}</td>
                <td className="px-4 py-3">
                  <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full ${r.online ? "bg-green-500" : "bg-slate-400"}`} />
                  {r.online ? "Online" : "Offline"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}