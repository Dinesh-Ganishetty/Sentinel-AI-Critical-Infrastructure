// ---------- ⌘K Command Palette (power-user navigation + actions) ----------
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Server, Activity, ShieldAlert, LineChart, Sparkles,
  Bell, FileText, Settings, Search, CornerDownLeft, ArrowUp, ArrowDown, Command,
} from "lucide-react";
import { useStore } from "../lib/store";
import { cn } from "../utils/cn";

const pages = [
  { label: "Dashboard", to: "/app", icon: LayoutDashboard, hint: "Overview" },
  { label: "Infrastructure", to: "/app/infrastructure", icon: Server, hint: "Sites & CRUD" },
  { label: "Live Monitoring", to: "/app/monitoring", icon: Activity, hint: "Telemetry" },
  { label: "Threat Detection", to: "/app/threats", icon: ShieldAlert, hint: "Alerts" },
  { label: "Predictive Analytics", to: "/app/analytics", icon: LineChart, hint: "Forecasts" },
  { label: "AI Recommendations", to: "/app/recommendations", icon: Sparkles, hint: "Engine" },
  { label: "Notifications", to: "/app/notifications", icon: Bell, hint: "Inbox" },
  { label: "Reports", to: "/app/reports", icon: FileText, hint: "Export" },
  { label: "Settings", to: "/app/settings", icon: Settings, hint: "Preferences" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const nav = useNavigate();
  const store = useStore();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) { setQ(""); setActive(0); setTimeout(() => inputRef.current?.focus(), 40); }
  }, [open]);

  const results = useMemo(() => {
    const ql = q.toLowerCase();
    const nav_ = pages.filter((p) => p.label.toLowerCase().includes(ql)).map((p) => ({ ...p, group: "Navigation" as const }));
    const infra = q ? store.infrastructures.filter((i) => i.name.toLowerCase().includes(ql)).slice(0, 4).map((i) => ({ label: i.name, hint: i.type, to: "/app/infrastructure", icon: Server, group: "Infrastructure" as const })) : [];
    const threats = q ? store.alerts.filter((a) => a.threatType.toLowerCase().includes(ql)).slice(0, 4).map((a) => ({ label: a.threatType, hint: a.infrastructureName, to: "/app/threats", icon: ShieldAlert, group: "Threats" as const })) : [];
    return [...nav_, ...infra, ...threats];
  }, [q, store]);

  const go = (to: string) => { nav(to); setOpen(false); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
      if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active].to); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, active]);

  return (
    <>
      {/* Trigger pill (topbar) */}
      <button
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-[#0e1526] px-3 py-2 text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-200 md:flex"
      >
        <Command className="h-3.5 w-3.5" /> Command
        <kbd className="ml-1 rounded bg-slate-700/60 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">⌘K</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[12vh]">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -8 }}
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0f1729] shadow-2xl shadow-black/60"
            >
              <div className="flex items-center gap-3 border-b border-slate-700 px-4 py-3.5">
                <Search className="h-4 w-4 text-slate-500" />
                <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} placeholder="Search pages, infrastructure, threats…" className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500" />
                <kbd className="rounded bg-slate-700/60 px-1.5 py-0.5 text-[10px] text-slate-400">ESC</kbd>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {results.length === 0 && <p className="px-3 py-8 text-center text-sm text-slate-500">No results for "{q}"</p>}
                {results.map((r, i) => (
                  <button
                    key={i}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r.to)}
                    className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition", active === i ? "bg-blue-600/20 ring-1 ring-blue-500/40" : "hover:bg-white/5")}
                  >
                    <r.icon className={cn("h-4 w-4", active === i ? "text-blue-300" : "text-slate-400")} />
                    <span className="flex-1 text-sm text-slate-200">{r.label}</span>
                    <span className="text-xs text-slate-500">{r.hint}</span>
                    {active === i && <CornerDownLeft className="h-3.5 w-3.5 text-blue-300" />}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4 border-t border-slate-700 px-4 py-2.5 text-[10px] text-slate-500">
                <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3" /><ArrowDown className="h-3 w-3" /> navigate</span>
                <span className="flex items-center gap-1"><CornerDownLeft className="h-3 w-3" /> open</span>
                <span className="ml-auto">Sentinel AI Command</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
