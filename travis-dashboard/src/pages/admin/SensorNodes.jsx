// src/pages/admin/SensorNodes.jsx
import PageHeader from "../../components/admin/PageHeader";
import { mockLocations, mockSensors, ONLINE_LIMIT_SEC, formatAgo } from "../../data/mockAdmin";

const th = "px-4 py-3 font-semibold text-gray-500 dark:text-gray-400";
const td = "px-4 py-3";

export default function SensorNodes() {
  // Look up the location name from the sensor's locationId.
  const nameOf = (id) => mockLocations.find((l) => l.id === id)?.name ?? "Unassigned";

  return (
    <div>
      <PageHeader title="Sensor Nodes">
        <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">
          Add Sensor
        </button>
      </PageHeader>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className={th}>Node ID</th><th className={th}>Location</th>
              <th className={th}>Last Reading</th><th className={th}>Battery</th>
              <th className={th}>Signal</th><th className={th}>Status</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockSensors.map((s) => {
              const online = s.lastReadingSec < ONLINE_LIMIT_SEC;
              return (
                <tr key={s.id} className="border-t border-gray-100 dark:border-gray-700">
                  <td className={`${td} font-mono text-xs`}>{s.id}</td>
                  <td className={td}>{nameOf(s.locationId)}</td>
                  <td className={`${td} text-gray-500 dark:text-gray-400`}>{formatAgo(s.lastReadingSec)}</td>
                  <td className={`${td} ${s.battery < 20 ? "font-semibold text-red-600" : ""}`}>{s.battery}%</td>
                  <td className={td}>{s.signal}</td>
                  <td className={td}>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${online ? "bg-green-600" : "bg-red-600"}`}>
                      {online ? "Online" : "Offline"}
                    </span>
                  </td>
                  <td className={`${td} text-right font-semibold`}><button>Configure</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}