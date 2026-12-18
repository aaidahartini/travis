import PageHeader from "../../components/admin/PageHeader";
import CongestionBar from "../../components/admin/CongestionBar";
import { mockLocations } from "../../data/mockAdmin";
import { calcFlow, getStatus, getColor } from "../../utils/congestion";

const th = "px-4 py-3 font-semibold text-gray-500 dark:text-gray-400";
const td = "px-4 py-3";

export default function Locations() {
  const rows = mockLocations.map((l) => {
    const pct = calcFlow(l.vehicles, l.capacity);
    return { ...l, pct, status: getStatus(pct), color: getColor(pct) };
  });

  return (
    <div>
      <PageHeader title="Monitored Locations" subtitle="Roads and areas tracked by TRAVIS sensor nodes.">
        <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">
          Add Location
        </button>
      </PageHeader>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className={th}>Location</th><th className={th}>Vehicles</th>
              <th className={th}>Congestion</th><th className={th}>Status</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-gray-100 dark:border-gray-700">
                <td className={`${td} font-semibold`}>{r.name}</td>
                <td className={td}>{r.vehicles}</td>
                <td className={td}>
                  <div className="flex min-w-[160px] items-center gap-3">
                    <div className="flex-1"><CongestionBar pct={r.pct} color={r.color} /></div>
                    <span className="w-10 tabular-nums">{r.pct}%</span>
                  </div>
                </td>
                <td className={`${td} font-semibold`} style={{ color: r.color }}>{r.status}</td>
                <td className={`${td} space-x-3 text-right font-semibold`}>
                  <button>Edit</button>
                  <button>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}