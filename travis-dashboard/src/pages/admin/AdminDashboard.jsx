// src/pages/admin/AdminLayout.jsx
import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { LayoutDashboard, TrendingUp, Cpu, MapPin, SlidersHorizontal, UserCheck, LogOut, Sun, Moon } from "lucide-react";
import { auth } from "../../firebase";
import useTheme from "../../hooks/useTheme";

const links = [
  { to: "/admin/overview",   label: "Overview",             icon: LayoutDashboard },
  { to: "/admin/trends",     label: "Trend Analysis",       icon: TrendingUp },
  { to: "/admin/sensors",    label: "Sensor Nodes",         icon: Cpu },
  { to: "/admin/locations",  label: "Monitoring Locations", icon: MapPin },
  { to: "/admin/thresholds", label: "Thresholds",           icon: SlidersHorizontal },
  { to: "/admin/approvals",  label: "Access Approval",      icon: UserCheck },
];

// Small live clock for the header (updates every second).
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id); // stop the timer when leaving the page
  }, []);
  return (
    <span className="text-sm tabular-nums text-gray-500 dark:text-gray-400">
      {now.toLocaleDateString()} · {now.toLocaleTimeString()}
    </span>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* HEADER: name left, clock + theme + logout right */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
        <div>
          <h1 className="text-lg font-bold">TRAVIS <span className="font-normal text-gray-500">Admin</span></h1>
        </div>
        <div className="flex items-center gap-3">
          <Clock />
          <button onClick={toggle} aria-label="Toggle theme"
            className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button onClick={handleLogout}
            className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row">
        {/* SIDEBAR: becomes a scrollable top bar on phones */}
        <nav className="flex gap-1 overflow-x-auto border-b border-gray-200 bg-white p-2 md:min-h-[calc(100vh-57px)] md:w-60 md:flex-col md:border-b-0 md:border-r dark:border-gray-700 dark:bg-gray-800">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        {/* Each child page renders here */}
        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}