export const DEFAULT_THRESHOLDS = {
  free_flow: { min: 0, max: 39 },
  moderate: { min: 40, max: 74 },
  heavy: { min: 75, max: 100 },
};

// Only 2 numbers are editable; the "min" of each level follows the previous max.
export function buildThresholds(freeMax, moderateMax) {
  return {
    free_flow: { min: 0, max: freeMax },
    moderate: { min: freeMax + 1, max: moderateMax },
    heavy: { min: moderateMax + 1, max: 100 },
  };
}

// (vehicles counted / max capacity) x 100, capped at 100
export function calcFlow(count, capacity) {
  if (!capacity || capacity <= 0) return 0;
  return Math.min(100, Math.round((count / capacity) * 100));
}

export function getStatus(value, t = DEFAULT_THRESHOLDS) {
  if (value <= t.free_flow.max) return "Free Flow";
  if (value <= t.moderate.max) return "Moderate";
  return "Heavy";
}

export function getColor(value, t = DEFAULT_THRESHOLDS) {
  const status = getStatus(value, t);
  if (status === "Free Flow") return "#16A34A";
  if (status === "Moderate") return "#EAB308"; // pure yellow is hard to see on white
  return "#DC2626";
}