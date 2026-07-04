// ---------- Professional SOC dashboard shell ----------
import { useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Server, Activity, ShieldAlert, LineChart, Sparkles,
  Bell, FileText, Settings, Search, LogOut, Menu, X, ChevronRight, Shield, User as UserIcon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useStore, useStats, actions } from "../../lib/store";
import { cn } from "../../utils/cn";
import { SeverityBadge } from "../ui";
import { CommandPalette } from "../CommandPalette";
import { AICopilot } from "../AICopilot";
import { OperationalFooter } from "../OperationalFooter";
import { DemoPanel } from "../DemoPanel";

const nav = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/infrastructure", label: "Infrastructure", icon: Server },
  { to: "/app/monitoring", label: "Live Monitoring", icon: Activity },
  { to: "/app/threats", label: "Threat Detection", icon: ShieldAlert },
  { to: "/app/analytics", label: "Predictive Analytics", icon: LineChart },
  { to: "/app/recommendations", label: "AI Recommendations", icon: Sparkles },
  { to: "/app/notifications", label: "Notifications", icon: Bell },
  { to: "/app/reports", label: "Reports", icon: FileText },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

const crumbMap: Record<string, string> = {
  app: "Home", infrastructure: "Infrastructure", monitoring: "Live Monitoring",
  threats: "Threat Detection", analytics: "Predictive Analytics",
  recommendations: "AI Recommendations", notifications: "Notifications",
  reports: "Reports", settings: "Settings",
};

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const store = useStore();
  const stats = useStats();
  const nav_ = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [query, setQuery] = useState("");

  const unread = store.notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const infra = store.infrastructures.filter((i) => i.name.toLowerCase().includes(q) || i.type.toLowerCase().includes(q)).slice(0, 4).map((i) => ({ kind: "Infrastructure", label: i.name, to: "/app/infrastructure" }));
    const alerts = store.alerts.filter((a) => a.threatType.toLowerCase().includes(q)).slice(0, 4).map((a) => ({ kind: "Threat", label: a.threatType, to: "/app/threats" }));
    return [...infra, ...alerts];
  }, [query, store]);

  const crumbs = loc.pathname.split("/").filter(Boolean);

  return (
    <div className="relative min-h-screen bg-[#0b1120] text-slate-200">
      <div className="aurora" />
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-800 bg-[#0e1526] transition-transform lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-600/30">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Sentinel<span className="text-blue-400">AI</span></p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">SOC Console</p>
          </div>
          <button className="ml-auto text-slate-400 lg:hidden" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex flex-col gap-1 p-3 no-scrollbar overflow-y-auto" style={{ maxHeight: "calc(100vh - 12rem)" }}>
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                isActive ? "bg-blue-600/15 text-blue-300 ring-1 ring-blue-500/30" : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <n.icon className="h-[18px] w-[18px]" />
              {n.label}
              {n.label === "Notifications" && unread > 0 && (
                <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="absolute inset-x-0 bottom-0 space-y-2 border-t border-slate-800 p-3">
          {/* mini system health */}
          <div className="rounded-lg border border-slate-700/50 bg-white/5 px-3 py-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-400">System Health</span>
              <span className={cn("font-bold", stats.avgHealth >= 80 ? "text-emerald-400" : stats.avgHealth >= 55 ? "text-amber-400" : "text-red-400")}>{stats.avgHealth}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-700">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${stats.avgHealth}%`, background: stats.avgHealth >= 80 ? "#10b981" : stats.avgHealth >= 55 ? "#f59e0b" : "#ef4444" }} />
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {user?.name?.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
              <p className="text-[10px] text-slate-400">{user?.role}</p>
            </div>
            <button onClick={logout} className="text-slate-400 hover:text-red-400"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}

      {/* Main */}
      <div className="relative z-10 lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-800 bg-[#0b1120]/90 px-4 backdrop-blur">
          <button className="text-slate-400 lg:hidden" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>

          {/* Global search */}
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Global search — infrastructure, threats…"
              className="w-full rounded-lg border border-slate-700 bg-[#0e1526] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-blue-500"
            />
            {searchResults.length > 0 && (
              <div className="absolute mt-2 w-full overflow-hidden rounded-lg border border-slate-700 bg-[#172033] shadow-xl">
                {searchResults.map((r, i) => (
                  <Link key={i} to={r.to} onClick={() => setQuery("")} className="flex items-center justify-between px-3 py-2.5 text-sm hover:bg-white/5">
                    <span className="text-slate-200">{r.label}</span>
                    <span className="text-[10px] uppercase text-slate-500">{r.kind}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <CommandPalette />
            <div className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-[#0e1526] px-3 py-1.5 md:flex">
              <span className="text-xs text-slate-400">AI Threat</span>
              <span className={cn("text-sm font-bold", stats.threatScore > 60 ? "text-red-400" : stats.threatScore > 35 ? "text-amber-400" : "text-emerald-400")}>{stats.threatScore}</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button onClick={() => { setNotifOpen((o) => !o); actions.refreshNotificationTimes(); }} className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-700 bg-[#0e1526] text-slate-300 hover:text-white">
                <Bell className="h-[18px] w-[18px]" />
                {unread > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">{unread}</span>}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-700 bg-[#172033] shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
                    <p className="text-sm font-semibold text-white">Notifications</p>
                    <button onClick={() => actions.markAllRead()} className="text-xs text-blue-400 hover:underline">Mark all read</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {store.notifications.slice(0, 8).map((n) => (
                      <button key={n.id} onClick={() => actions.markNotificationRead(n.id)} className={cn("flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-white/5", !n.read && "bg-blue-500/5")}>
                        <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-slate-600" : "bg-blue-400")} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2"><SeverityBadge severity={n.severity} /><span className="text-[10px] text-slate-500">{n.time}</span></div>
                          <p className="mt-1 truncate text-xs text-slate-300">{n.message}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  <Link to="/app/notifications" onClick={() => setNotifOpen(false)} className="block border-t border-slate-700 px-4 py-2.5 text-center text-xs font-medium text-blue-400 hover:bg-white/5">View all</Link>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative">
              <button onClick={() => setProfileOpen((o) => !o)} className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0e1526] py-1.5 pl-1.5 pr-2.5">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-blue-600 text-[10px] font-bold text-white">{user?.name?.slice(0, 2).toUpperCase()}</span>
                <span className="hidden text-xs font-medium text-slate-200 sm:block">{user?.name}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-700 bg-[#172033] shadow-2xl">
                  <div className="border-b border-slate-700 px-4 py-3">
                    <p className="text-sm font-semibold text-white">{user?.name}</p>
                    <p className="text-xs text-slate-400">{user?.email}</p>
                    <span className="mt-2 inline-block rounded bg-blue-600/20 px-2 py-0.5 text-[10px] font-semibold text-blue-300">{user?.role}</span>
                  </div>
                  <Link to="/app/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"><UserIcon className="h-4 w-4" /> Profile & Settings</Link>
                  <button onClick={() => { logout(); nav_("/"); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-white/5"><LogOut className="h-4 w-4" /> Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-1.5 px-5 pt-4 text-xs text-slate-500">
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              <span className={cn(i === crumbs.length - 1 ? "text-slate-300" : "")}>{crumbMap[c] || c}</span>
            </span>
          ))}
        </div>

        {/* Page content */}
        <main className="p-5 pb-14">
          <Outlet />
        </main>
      </div>

      {/* AI Copilot floating assistant */}
      <AICopilot />

      {/* Demo scenarios trigger */}
      <DemoPanel />

      {/* Operational HUD footer */}
      <OperationalFooter />
    </div>
  );
}
