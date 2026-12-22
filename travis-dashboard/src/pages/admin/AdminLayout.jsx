import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import {
  Menu, LayoutDashboard, TrendingUp, Radio, MapPin, SlidersHorizontal,
  UserCheck, LogOut, Sun, Moon, ArrowLeft, ShieldCheck,
} from "lucide-react";
import { auth } from "../../firebase";
import useDb from "../../hooks/useDb";
import useTheme from "../../hooks/useTheme";

const links = [
  { to: "/admin/overview",   label: "Overview",         icon: LayoutDashboard },
  { to: "/admin/trends",     label: "Trend Analysis",   icon: TrendingUp },
  { to: "/admin/sensors",    label: "Sensor Nodes",     icon: Radio },
  { to: "/admin/locations",  label: "Locations",        icon: MapPin },
  { to: "/admin/thresholds", label: "Thresholds",       icon: SlidersHorizontal },
  { to: "/admin/approvals",  label: "Access Approvals", icon: UserCheck },
];

// Live clock for the header: re-renders every second.
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id); // stop the timer when the layout unmounts
  }, []);
  return (
    <span className="text-sm tabular-nums text-gray-500 dark:text-gray-400">
      <span className="hidden sm:inline">{now.toLocaleDateString()}</span> 
      {now.toLocaleTimeString()}
    </span>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  // Sidebar state: remembered, else open on desktop / closed on phones.
  const [open, setOpen] = useState(() => {
    try {
      const saved = localStorage.getItem("travis-sidebar");
      if (saved !== null) return saved === "open";
    } catch {}
    return window.innerWidth >= 768;
  });
  useEffect(() => {
    try { localStorage.setItem("travis-sidebar", open ? "open" : "closed"); } catch {}
  }, [open]);

  // Pending access requests for access approvals

  const { data: users } = useDb("users");
  const pending = Object.values(users || {}).filter(
    (u) => u.role_id !== "role_admin" && ( u.approval_status || "pending" ) === "pending"
  ).length;

  const email = auth.currentUser?.email || "admin";
  const name = email.split("@")[0];

  const logout = async () => {
    await signOut(auth);
    navigate("/admin/login");
  };

  // On phones, close the drawer after choosing a page.
  const closeOnMobile = () => {
    if (window.innerWidth < 768) setOpen(false);
  };

  const row = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium";
  const idle = "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* HEADER: always visible*/}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle sidebar"
            aria-expanded={open}
            className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
          <Menu size={24} />
          </button>
          <div className="flex items-baseline gap-2">
            <h1 className="text-lg font-extrabold tracking-tight">TRAVIS</h1>
            <span className="hidden text-xs text-gray-500 dark:text-gray-400 sm:inline">Admin Console</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock />
          <button
            onClick={toggle}
            aria-label="Toggle dark or light mode"
            className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            {theme === "dark" ? <Sun size={22} /> : <Moon size={22} />}
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Phone only: dim backdrop, click to close */}
        {open && (
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-14 z-20 bg-black/30 md:hidden"
          />
        )}
        {/* SIDEBAR: drawer on phones, pushes content on desktop */}
        <aside
          className={`fixed bottom-0 left-0 top-14 z-30 flex w-64 flex-col border-r border-gray-200 bg-white p-3 transition-transform duration-200 dark:border-gray-700 dark:bg-gray-800 md:sticky md:h-[calc(100vh-3.5rem)] md:shrink-0 ${
            open ? "translate-x-0" : "-translate-x-full md:hidden"
          }`}
        >
          {/* User card: also the (hidden) link to the admin dashboard */}
      <NavLink
        to="/admin/dashboard"
        onClick={closeOnMobile}
        title="Open admin dashboard"
        className={({ isActive }) =>
            `mb-4 flex items-center gap-3 rounded-xl bg-gray-100 p-3 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 ${
            isActive ? "ring-2 ring-slate-900 dark:ring-white" : ""
            }`
        }
        >
        <ShieldCheck size={18} />
        <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-300">Administrator</p>
        </div>
        </NavLink>

          {/* Menu */}
          <nav className="flex flex-col gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeOnMobile}
                className={({ isActive }) =>
                  `${row} ${isActive ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : idle}`
                }
              >
                <Icon size={18} />
                <span className="flex-1">{label}</span>
                {to.endsWith("approvals") && pending > 0 && (
                  <span className="rounded-full bg-red-600 px-2 text-xs font-bold text-white">{pending}</span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Bottom */}
          <div className="mt-auto flex flex-col gap-1">
            <NavLink to="/" className={`${row} ${idle}`}>
              <ArrowLeft size={18} /> Public View
            </NavLink>
            <button onClick={logout} className={`${row} ${idle}`}>
              <LogOut size={18} /> Sign out
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}