import ManageTable from "../../components/admin/ManageTable";
import { useDb } from "../../hooks/useDb";

export default function SensorNodes({ readOnly = false }) {
  const { data: segments } = useDb("route_segments");

  const fields = [
    {
      key: "segment_id", label: "Location", type: "select", required: true,
      options: Object.entries(segments || {}).map(([id, s]) => ({ value: id, label: s.name })),
    },
    { key: "mac_address", label: "MAC address (optional)", type: "text" },
    { key: "max_capacity", label: "Max capacity (vehicles/min)", type: "number", required: true },
  ];

  return (
    <ManageTable
      title="Sensor Nodes" singular="sensor" path="sensors"
      idLabel="Sensor ID" fields={fields} readOnly={readOnly}
    />
  );
}