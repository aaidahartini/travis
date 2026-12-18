// src/pages/admin/AdminDashboard.jsx
import { ShieldCheck } from "lucide-react";
import { auth } from "../../firebase";
import PageHeader from "../../components/admin/PageHeader";

export default function AdminDashboard() {
  const user = auth.currentUser;
  const rows = [
    ["Email", user?.email],
    ["Role", "Administrator"],
    ["User ID", user?.uid],
    ["Last sign-in", user?.metadata?.lastSignInTime],
    ["Account created", user?.metadata?.creationTime],
  ];

  return (
    <div className="max-w-xl">
      <PageHeader title="Admin Dashboard" subtitle="Your account and access details." />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center gap-3">
          <ShieldCheck size={28} />
          <p className="text-lg font-semibold">Administrator access</p>
        </div>
        <dl className="divide-y divide-gray-100 text-sm dark:divide-gray-700">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="text-gray-500 dark:text-gray-400">{k}</dt>
              <dd className="break-all text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}