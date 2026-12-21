import { ref, update } from "firebase/database";
import { Check, X } from "lucide-react";
import { auth, db } from "../../firebase";
import useDb from "../../hooks/useDb";
import PageHeader from "../../components/admin/PageHeader";
import { tableWrap, th, td } from "../../components/admin/userInterface";

const fmt = (ms) => (ms ? new Date(ms).toLocaleDateString() : "—");

function Section({ title, rows, actions, dateLabel, dateKey, empty }) {
  return (
    <section className="mb-6">
      <h3 className="mb-2 font-semibold">{title} <span className="text-gray-500">({rows.length})</span></h3>
      <div className={tableWrap}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className={th}>Name</th><th className={th}>Email</th><th className={th}>Organization</th>
              <th className={th}>Email Status</th><th className={th}>{dateLabel}</th>
              <th className={`${th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.uid} className="border-t border-gray-100 dark:border-gray-700">
                <td className={`${td} font-semibold`}>{u.full_name || "—"}</td>
                <td className={td}>{u.email}</td>
                <td className={td}>{u.organization || "—"}</td>
                <td className={td}>
                  <span className={u.email_verified ? "text-green-600" : "text-yellow-600"}>
                    {u.email_verified ? "Verified" : "Not verified"}
                  </span>
                </td>
                <td className={td}>{fmt(u[dateKey])}</td>
                <td className={`${td} text-right`}>{actions(u)}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">{empty}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function AccessApproval() {
  const { data, loading, error } = useDb("users");

  // Authorities/town planners only; the admin account is not listed
  const people = Object.entries(data || {})
    .filter(([, u]) => u.role_id !== "role_admin")
    .map(([uid, u]) => ({ uid, ...u, status: u.approval_status || "pending" }));

  const decide = (uid, status) =>
    update(ref(db, `users/${uid}`), {
      approval_status: status,
      reviewed_by: auth.currentUser?.email ?? "admin",
      reviewed_at: Date.now(),
    });

  const btn = "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold";
  const approveBtn = (u) => (
    <button onClick={() => decide(u.uid, "approved")} disabled={!u.email_verified}
      title={u.email_verified ? "" : "Email must be verified first"}
      className={`${btn} bg-slate-900 text-white disabled:opacity-40 dark:bg-white dark:text-slate-900`}>
      <Check size={14} /> Approve
    </button>
  );
  const rejectBtn = (u, label = "Reject") => (
    <button onClick={() => decide(u.uid, "rejected")}
      className={`${btn} ml-2 border border-gray-300 dark:border-gray-600`}>
      <X size={14} /> {label}
    </button>
  );

  return (
    <div>
      <PageHeader title="Access Approvals"
        subtitle="Approve or reject Town Planner and Local Authority access requests. Users must verify their email before approval." />
      {loading && <p>Loading…</p>}
      {error && <p className="text-red-600">Cannot read requests: {error.message}</p>}

      <Section title="Pending Requests" dateLabel="Submitted" dateKey="requested_at"
        rows={people.filter((u) => u.status === "pending")}
        actions={(u) => <>{approveBtn(u)}{rejectBtn(u)}</>}
        empty="No pending requests." />
      <Section title="Approved" dateLabel="Approved on" dateKey="reviewed_at"
        rows={people.filter((u) => u.status === "approved")}
        actions={(u) => rejectBtn(u, "Revoke")}
        empty="No approved users yet." />
      <Section title="Rejected" dateLabel="Rejected on" dateKey="reviewed_at"
        rows={people.filter((u) => u.status === "rejected")}
        actions={(u) => approveBtn(u)}
        empty="No rejected requests." />
    </div>
  );
}