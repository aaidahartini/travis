import { useState, useEffect } from "react";
import { Menu, Sun, Moon } from "lucide-react";

function PageHeader({isDark, onToggleTheme, menuOpen, onToggleMenu}){
    const [now, setNow] = useState(new Date());
    useEffect(() =>{
        const interval = setInterval(() =>{
            setNow(new Date());
        }, 1000);
        return () => {
            clearInterval(interval);
        };
    }, []);

    return (
        <header className="sticky top-0 z-40 flex h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 transition-colors duration-300 dark:border-slate-700 dark:bg-slate-900">
        {/* Hamburger + system name */}
        <div className="flex items-center gap-3">
            <button
            type="button"
            onClick={onToggleMenu}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
            <Menu size={24} />
            </button>
            <div>
            <h1 className="text-2xl font-bold leading-tight text-slate-900 dark:text-white">TRAVIS</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Admin Console</p>
            </div>
        </div>

        {/* Theme toggle + time and date (same order as the commuter header) */}
        <div className="flex items-center gap-4">
            <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
            className="rounded-full border border-slate-300 p-2 text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
            {isDark ? <Sun size={24} /> : <Moon size={24} />}
            </button>
            <div className="flex flex-col items-end">
            <span className="text-xl font-semibold">{now.toLocaleTimeString()}</span>
            <span className="text-sm text-gray-500">{now.toLocaleDateString()}</span>
            </div>
        </div>
        </header>
    );
}
export default PageHeader;