 export const DEVICE_TYPES = [
  { value: "esp32",      label: "ESP32 Microcontroller",       prefix: "ESP32", reports: true  },
  { value: "ultrasonic", label: "Ultrasonic Sensor (HC-SR04)", prefix: "US",    reports: true  },
  { value: "lcd",        label: "LCD Display",                 prefix: "LCD",   reports: false },
  { value: "other",      label: "Other",                       prefix: "DEV",   reports: false },
];

export const typeOf = (v) => DEVICE_TYPES.find((t) => t.value === v) || DEVICE_TYPES[3];

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Next free ID for this type + location: ESP32-C-A, then ESP32-C-B, ...
export function nextNodeId(type, locCode, existingIds) {
  const prefix = typeOf(type).prefix;
  for (const L of LETTERS) {
    const id = `${prefix}-${locCode}-${L}`;
    if (!existingIds.includes(id)) return id;
  }
  return null;
}

// Suggest a location ID from the name ("Canselori Junction" -> "C"); skip codes already taken.
export function suggestCode(name, taken) {
  const clean = name.toUpperCase().replace(/[^A-Z0-9 ]/g, "").trim();
  if (!clean) return "";
  if (!taken.includes(clean[0])) return clean[0];
  const initials = clean.split(" ").map((w) => w[0]).join("");
  if (initials.length > 1 && !taken.includes(initials)) return initials;
  const squashed = clean.replace(/ /g, "");
  for (let i = 2; i <= Math.min(4, squashed.length); i++) {
    if (!taken.includes(squashed.slice(0, i))) return squashed.slice(0, i);
  }
  return "";
}