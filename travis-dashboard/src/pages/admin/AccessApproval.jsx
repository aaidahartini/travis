import { useState } from "react";
import { ref, update } from "firebase/database";
import { db } from "../../firebase";
import { useDb } from "../../hooks/useDb";
import { useAuth } from "../../context/AuthContext";

const TABS = ["pending", "approved", "rejected"];

export default function AccessApproval() {
  const { data, loading, error } = useDb("users");
  const { currentUser } = useAuth();
  const [tab, setTab] = useState("pending");
  const [busyId, setBusyId] = useState(null);

  const users = Object.entries(data || {})
    .map(([uid, u]) => ({ uid, ...u, approval_status: u.approval_status ?? "pending" }))
    .filter((u) => u.role_id !== "role_admin"); // admins are not approved here

  const count = (status) => users.filter((u) => u.approval_status === status).length;
  const shown = users.filter((u) => u.approval_status === tab);

  async function setStatus(uid, status) {
    setBusyId(uid);
    try {
      await update(ref(db, `users/${uid}`), {
        approval_status: status,
        reviewed_by: currentUser.uid, // audit trail: who decided, and when
        reviewed_at: Date.now(),
      });
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const btn = "rounded-md px-3 py-1 text-xs font-semibold text-white disabled:opacity-50";

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold">Access Approval</h2>

      <div className="mb-4 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize ${
              tab === t ? "bg-blue-600 text-white" : "bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {t} ({count(t)})
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-slate-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Organisation</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Email verified</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && !loading && (
              <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-500">No {tab} requests.</td></tr>
            )}
            {shown.map((u) => (
              <tr key={u.uid} className="border-t border-slate-200 dark:border-slate-700">
                <td className="px-4 py-3">{u.organization || "—"}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.email_verified ? "Yes" : "No"}</td>
                <td className="space-x-2 px-4 py-3 text-right">
                  {u.approval_status !== "approved" && (
                    <button disabled={busyId === u.uid} onClick={() => setStatus(u.uid, "approved")} className={`${btn} bg-green-600 hover:bg-green-700`}>Approve</button>
                  )}
                  {u.approval_status !== "rejected" && (
                    <button disabled={busyId === u.uid} onClick={() => setStatus(u.uid, "rejected")} className={`${btn} bg-red-600 hover:bg-red-700`}>
                      {u.approval_status === "approved" ? "Revoke" : "Reject"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}