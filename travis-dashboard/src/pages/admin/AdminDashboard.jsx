// src/pages/admin/AdminDashboard.jsx
import { ShieldCheck } from "lucide-react";
import { auth } from "../../firebase";
import useDb from "../../hooks/useDb";
import PageHeader from "../../components/admin/PageHeader";

const ROLE_NAMES = {
  role_admin: "Administrator",
  role_authority: "Authority",
};
const fmt = (ms) => (ms ? new Date(ms).toLocaleString() : "—");

export default function AdminDashboard() {
  const uid = auth.currentUser?.uid;
  const { data: profile, loading, error } = useDb(`users/${uid}`);

  const rows = [
    ["Email", profile?.email],
    ["Role", ROLE_NAMES[profile?.role_id] ?? profile?.role_id],
    ["User ID", uid],
    ["Last sign-in", fmt(profile?.last_sign_in)],
    ["Account created", fmt(profile?.created_at)],
  ];

  return (
    <div className="max-w-xl">
      <PageHeader title="Admin Dashboard" subtitle="Your account and access details." />
      {loading && <p>Loading…</p>}
      {error && <p className="text-red-600">Cannot read profile: {error.message}</p>}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center gap-3">
          <ShieldCheck size={28} />
          <p className="text-lg font-semibold">Administrator access</p>
        </div>
        <dl className="divide-y divide-gray-100 text-sm dark:divide-gray-700">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="text-gray-500 dark:text-gray-400">{k}</dt>
              <dd className="break-all text-right font-medium">{v || "—"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}