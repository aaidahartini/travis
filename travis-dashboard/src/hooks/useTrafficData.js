// src/hooks/useTrafficData.js  -- ONE place that joins everything for all pages
import { useEffect, useMemo, useState } from "react";
import useDb from "./useDb";
import { DEFAULT_THRESHOLDS, calcFlow, getStatus, getColor } from "../utils/congestion";
import { typeOf } from "../data/device";

export const ONLINE_LIMIT_SEC = 180;
export const NO_DATA_COLOR = "#9CA3AF";

export function formatAgo(sec) {
  if (sec === null) return "—";
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  return `${Math.floor(sec / 3600)}h ago`;
}

export default function useTrafficData() {
  const locQ = useDb("route_segments");
  const senQ = useDb("sensors");
  const latQ = useDb("latest");
  const thrQ = useDb("thresholds");

  // Re-render every 15 s so "online/offline" and "12s ago" keep moving
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(id);
  }, []);

  const loading = locQ.loading || senQ.loading || latQ.loading || thrQ.loading;
  const error = locQ.error || senQ.error || latQ.error || thrQ.error;

  const result = useMemo(() => {
    const nowSec = Math.floor(Date.now() / 1000);
    const thresholds = thrQ.data || DEFAULT_THRESHOLDS;
    const latest = latQ.data || {};

    const sensors = Object.entries(senQ.data || {})
      .map(([id, s]) => {
        const t = typeOf(s.type);
        const l = latest[id];
        const ago = l?.timestamp ? Math.max(0, nowSec - l.timestamp) : null;
        const online = t.reports && ago !== null && ago < ONLINE_LIMIT_SEC;
        let signal = "—";
        if (typeof l?.rssi === "number") signal = l.rssi >= -60 ? "Strong" : l.rssi >= -75 ? "Moderate" : "Weak";
        const status = !t.reports ? "N/A" : online ? "Online" : ago === null ? "Waiting" : "Offline";
        return { id, ...s, typeLabel: t.label, reports: t.reports, ago, online, status, signal,
                 battery: l?.battery ?? null, count: l?.vehicle_count ?? 0 };
      })
      .sort((a, b) => a.id.localeCompare(b.id));

    const locations = Object.entries(locQ.data || {})
      .map(([code, l]) => {
        const counters = sensors.filter((s) => s.segment_id === code && s.type === "ultrasonic");
        const live = counters.filter((s) => s.online);
        const vehicles = live.reduce((sum, s) => sum + s.count, 0);
        const capacity = counters.reduce((sum, s) => sum + (Number(s.max_capacity) || 0), 0);
        const hasData = live.length > 0 && capacity > 0;
        const pct = hasData ? calcFlow(vehicles, capacity) : 0;
        return {
          code, ...l, vehicles, capacity, hasData, pct,
          status: hasData ? getStatus(pct, thresholds) : "No data",
          color: hasData ? getColor(pct, thresholds) : NO_DATA_COLOR,
        };
      })
      .sort((a, b) => a.code.localeCompare(b.code));

    return { locations, sensors, thresholds };
  }, [locQ.data, senQ.data, latQ.data, thrQ.data, tick]);

  return { ...result, loading, error };
}