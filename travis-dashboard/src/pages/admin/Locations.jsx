import ManageTable from "../../components/admin/ManageTable";
import { useDb } from "../../hooks/useDb";

export default function Locations({ readOnly = false }) {
  const { data: sensors } = useDb("sensors");

  const fields = [
    { key: "name", label: "Location name", type: "text", required: true },
    { key: "description", label: "Description", type: "text" },
  ];

  // Foreign-key protection: don't delete a location that a sensor still uses
  function beforeDelete(id) {
    const inUse = Object.values(sensors || {}).some((s) => s.segment_id === id);
    return inUse ? "A sensor is still assigned to this location. Move or remove the sensor first." : null;
  }

  return (
    <ManageTable
      title="Monitored Locations" singular="location" path="route_segments"
      idLabel="Location ID" fields={fields} readOnly={readOnly} beforeDelete={beforeDelete}
    />
  );
}