//Sample data for interface temporarily

export const mockLocations = [
  { id: "canselori", name: "Canselori Junction", description: "Junction in front of Canselori leading to FCSIT", vehicles: 9,  capacity: 20 },
  { id: "entrance",  name: "UNIMAS Entrance",    description: "UNIMAS East Campus gate entrance (POS INFO)", vehicles: 17, capacity: 20 },
];

// Two ultrasonic sensors (A/B) on each ESP32 board.
// lastReadingSec = how many seconds ago the last reading arrived.
export const mockSensors = [
  { id: "ESP32-C-A", locationId: "canselori", lastReadingSec: 12,  battery: 92, signal: "Strong" },
  { id: "ESP32-C-B", locationId: "canselori", lastReadingSec: 15,  battery: 92, signal: "Strong" },
  { id: "ESP32-E-A", locationId: "entrance",  lastReadingSec: 20,  battery: 64, signal: "Moderate" },
  { id: "ESP32-E-B", locationId: "entrance",  lastReadingSec: 300, battery: 12, signal: "Weak" },
];

export const ONLINE_LIMIT_SEC = 300; // under 5 minutes = online

export function formatAgo(sec) {
  if (sec < 60) return `${sec}s ago`;
  return `${Math.floor(sec / 60)}m ago`;
}      