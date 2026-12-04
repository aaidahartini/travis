import { useMemo } from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import DailyPatternChart from "../../components/common/DailyPatternCharts";
import { hourlyByLocation } from "../../data/mockData";
import { getColor } from "../../utils/congestion";

// Replace this with a Firebase read once traffic_patterns exists
function useTrendData() {
  return useMemo(() => {
    const ids = Object.keys(hourlyByLocation);
    const today = Array.from({ length: 24 }, (_, h) => ({
      hour: String(h),
      congestion: Math.round(ids.reduce((s, id) => s + hourlyByLocation[id][h], 0) / ids.length),
    }));

    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      const weekend = d.getDay() === 0 || d.getDay() === 6;
      return {
        date: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
        weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
        congestion: Math.round(48 + 14 * Math.sin(i / 2.5) - (weekend ? 18 : 0)),
      };
    });
    return { today, days };
  }, []);
}

const panel = "rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800";
const avg = (arr) => Math.round(arr.reduce((s, d) => s + d.congestion, 0) / arr.length);

function LinePanel({ title, data, xKey, xInterval = 0 }) {
  return (
    <div className={panel}>
      <h3 className="mb-2 text-sm text-slate-500 dark:text-slate-400">{title}</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey={xKey} interval={xInterval} tick={{ fill: "currentColor", fontSize: 12 }} />
            <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "currentColor", fontSize: 12 }} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Line type="monotone" dataKey="congestion" stroke="#2563EB" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function TrendAnalysis() {
  const { today, days } = useTrendData();

  const week = days.slice(-7);
  const busiest = days.reduce((a, b) => (b.congestion > a.congestion ? b : a));
  const peakHours = [...today].sort((a, b) => b.congestion - a.congestion).slice(0, 3);
  const hh = (h) => `${String(h).padStart(2, "0")}:00`;

  const summary = [
    ["Average congestion (last 7 days)", `${avg(week)}%`],
    ["Average congestion (last 30 days)", `${avg(days)}%`],
    ["Busiest day (last 30 days)", `${busiest.weekday}, ${busiest.date} (${busiest.congestion}%)`],
    ["Peak hour today", hh(peakHours[0].hour)],
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Trend Analysis</h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DailyPatternChart data={today} title="Today's hourly congestion (all locations)" />
        </div>

        <div className={panel}>
          <h3 className="mb-3 text-sm text-slate-500 dark:text-slate-400">Peak hours today</h3>
          <ol className="space-y-3">
            {peakHours.map((p, i) => (
              <li key={p.hour} className="flex items-center justify-between">
                <span>#{i + 1} &nbsp; {hh(p.hour)}</span>
                <span className="font-bold" style={{ color: getColor(p.congestion) }}>{p.congestion}%</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LinePanel title="Weekly trend (last 7 days)" data={week} xKey="weekday" />
        <LinePanel title="30-day trend" data={days} xKey="date" xInterval={4} />
      </div>

      <div className={`${panel} overflow-x-auto`}>
        <h3 className="mb-3 text-sm text-slate-500 dark:text-slate-400">Historical summary</h3>
        <table className="w-full text-left text-sm">
          <tbody>
            {summary.map(([label, value]) => (
              <tr key={label} className="border-t border-slate-200 first:border-0 dark:border-slate-700">
                <td className="py-3 text-slate-500 dark:text-slate-400">{label}</td>
                <td className="py-3 font-semibold">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}