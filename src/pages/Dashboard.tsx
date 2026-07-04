import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Server, Bell, ShieldAlert, CheckCircle2, Brain, Wifi, ArrowUpRight, Sparkles, TrendingUp,
  Globe, Radio, Clock, ShieldCheck, AlertTriangle,
} from "lucide-react";
import { useStore, useStats } from "../lib/store";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader, SeverityBadge, AlertStatusBadge, StatusBadge, ProgressBar, Gauge } from "../components/ui";
import { LineChart, DoughnutChart, BarChart } from "../components/charts";
import { ThreatMap } from "../components/ThreatMap";
import { LiveFeed } from "../components/LiveFeed";
import { CameraGrid } from "../components/CameraGrid";
import { priorityScore, timeAgo } from "../lib/simulator";

const labels24 = Array.from({ length: 24 }, (_, i) => `${i}:00`);

function StatusStrip() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-slate-700/50 bg-gradient-to-r from-[#172033] to-[#141d30] px-4 py-2.5 text-xs">
      <span className="flex items-center gap-2 font-semibold text-emerald-400"><Radio className="h-3.5 w-3.5 animate-blink" /> ALL SYSTEMS OPERATIONAL</span>
      <span className="flex items-center gap-1.5 text-slate-400"><Globe className="h-3.5 w-3.5" /> Region: Global · 8 zones</span>
      <span className="flex items-center gap-1.5 text-slate-400"><ShieldCheck className="h-3.5 w-3.5 text-blue-400" /> Defense posture: Elevated</span>
      <span className="ml-auto flex items-center gap-1.5 font-mono text-slate-300"><Clock className="h-3.5 w-3.5" /> {now.toLocaleTimeString()} UTC{now.getTimezoneOffset() <= 0 ? "+" : "-"}{Math.abs(now.getTimezoneOffset() / 60)}</span>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tint, sub, to, glow }: { icon: any; label: string; value: string | number; tint: string; sub?: string; to?: string; glow?: string }) {
  const inner = (
    <motion.div whileHover={{ y: -4 }} className="group relative overflow-hidden rounded-xl border border-slate-700/50 bg-[#172033] p-4 shadow-lg shadow-black/20 transition-colors hover:border-slate-600">
      {/* animated corner glow */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-40 blur-2xl transition-opacity group-hover:opacity-70" style={{ background: glow ?? "rgba(37,99,235,0.4)" }} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-400">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-white">{value}</p>
          {sub && <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400"><TrendingUp className="h-3 w-3" /> {sub}</p>}
        </div>
        <div className={`grid h-10 w-10 place-items-center rounded-lg ${tint}`}><Icon className="h-5 w-5" /></div>
      </div>
    </motion.div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

export function Dashboard() {
  const store = useStore();
  const stats = useStats();

  const recentAlerts = store.alerts.slice(0, 6);
  const topThreats = [...store.alerts]
    .filter((a) => a.status !== "Resolved")
    .sort((a, b) => priorityScore(b.severity, b.confidence) - priorityScore(a.severity, a.confidence))
    .slice(0, 5);
  const topRecs = store.recommendations.slice(0, 4);

  // Infra status distribution for doughnut
  const dist = { Healthy: 0, Warning: 0, Critical: 0 };
  store.infrastructures.forEach((i) => { dist[i.status]++; });

  // Equipment health bar (per infra)
  const equip = store.infrastructures.slice(0, 7);

  return (
    <div className="space-y-6">
      {store.activeScenario && (() => {
        const sc = store.scenarios.find((s) => s.id === store.activeScenario?.id);
        return (
          <div className="glow-critical flex items-center gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-200">LIVE SCENARIO: {sc?.title}</p>
              <p className="text-xs text-red-300/80">{sc?.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-white/10 px-2 py-1 text-[10px] font-semibold text-red-200">Step {store.activeScenario!.currentStep + 1} / {sc?.steps.length}</span>
            </div>
          </div>
        );
      })()}
      <StatusStrip />
      <PageHeader
        title="Operations Dashboard"
        subtitle="Real-time overview of all monitored critical infrastructure."
        action={<Link to="/app/threats" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">View Threats <ArrowUpRight className="h-4 w-4" /></Link>}
      />

      {/* Top cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Server} label="Total Infrastructure" value={stats.totalInfrastructure} tint="bg-blue-500/15 text-blue-400" to="/app/infrastructure" glow="rgba(37,99,235,0.5)" />
        <StatCard icon={Bell} label="Total Alerts" value={stats.totalAlerts} tint="bg-violet-500/15 text-violet-400" to="/app/threats" glow="rgba(139,92,246,0.5)" />
        <StatCard icon={ShieldAlert} label="Critical Alerts" value={stats.criticalAlerts} tint="bg-red-500/15 text-red-400" to="/app/threats" glow="rgba(239,68,68,0.5)" />
        <StatCard icon={CheckCircle2} label="Resolved Alerts" value={stats.resolvedAlerts} tint="bg-emerald-500/15 text-emerald-400" glow="rgba(16,185,129,0.5)" />
        <StatCard icon={Brain} label="AI Threat Score" value={stats.threatScore} tint="bg-amber-500/15 text-amber-400" glow="rgba(245,158,11,0.5)" />
        <StatCard icon={Wifi} label="Devices Online" value={stats.devicesOnline.toLocaleString()} tint="bg-cyan-500/15 text-cyan-400" sub={`of ${stats.totalDevices.toLocaleString()}`} glow="rgba(6,182,212,0.5)" />
      </div>

      {/* Global threat map + live feed */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader title="Global Threat Map" subtitle="Live geo-located infrastructure & attack vectors" action={<span className="flex items-center gap-1.5 text-xs text-blue-400"><Globe className="h-3.5 w-3.5" /> real-time</span>} />
          <div className="h-[340px] p-3"><ThreatMap /></div>
        </Card>
        <Card className="flex flex-col">
          <CardHeader title="Live Activity Feed" subtitle="Streaming events" action={<span className="flex items-center gap-1 text-xs text-emerald-400"><Radio className="h-3 w-3 animate-blink" /> live</span>} />
          <div className="flex-1 overflow-y-auto p-3"><LiveFeed limit={7} /></div>
        </Card>
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Threat Trend (24h)" subtitle="Detected threats over time" action={<span className="text-xs text-blue-400">live</span>} />
          <div className="h-64 p-4"><LineChart labels={labels24} data={store.threatTrend} color="#ef4444" /></div>
        </Card>
        <Card>
          <CardHeader title="Infrastructure Status" />
          <div className="grid h-64 place-items-center p-4">
            <div className="h-full w-full"><DoughnutChart labels={["Healthy", "Warning", "Critical"]} data={[dist.Healthy, dist.Warning, dist.Critical]} colors={["#10b981", "#f59e0b", "#ef4444"]} /></div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Energy Usage (24h)" subtitle="% avg load" />
          <div className="h-56 p-4"><LineChart labels={labels24} data={store.energyTrend} color="#f59e0b" /></div>
        </Card>
        <Card>
          <CardHeader title="Equipment Health" subtitle="Health score by site" />
          <div className="h-56 p-4"><BarChart labels={equip.map((e) => e.type.slice(0, 4))} data={equip.map((e) => e.healthScore)} colors={equip.map((e) => e.healthScore >= 80 ? "#10b981" : e.healthScore >= 55 ? "#f59e0b" : "#ef4444")} /></div>
        </Card>
        <Card>
          <CardHeader title="AI Threat Score" subtitle="Composite risk index" />
          <div className="grid h-56 place-items-center p-4">
            <Gauge value={stats.threatScore} size={150} color={stats.threatScore > 60 ? "#ef4444" : stats.threatScore > 35 ? "#f59e0b" : "#10b981"} label="Risk" />
          </div>
        </Card>
      </div>

      {/* Widgets row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Recent alerts */}
        <Card className="lg:col-span-2">
          <CardHeader title="Recent Alerts" action={<Link to="/app/threats" className="text-xs text-blue-400 hover:underline">View all</Link>} />
          <div className="divide-y divide-slate-700/50">
            {recentAlerts.map((a) => (
              <div key={a.id} className="animate-slide-in flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><SeverityBadge severity={a.severity} /><span className="truncate text-sm font-medium text-slate-200">{a.threatType}</span></div>
                  <p className="mt-1 truncate text-xs text-slate-500">{a.infrastructureName} · {a.time}</p>
                </div>
                <AlertStatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </Card>

        {/* Top threats */}
        <Card>
          <CardHeader title="Top Threats" subtitle="By AI priority" />
          <div className="space-y-3 p-4">
            {topThreats.map((t) => (
              <div key={t.id}>
                <div className="flex items-center justify-between text-sm"><span className="truncate text-slate-200">{t.threatType}</span><span className="text-xs font-semibold text-slate-400">{priorityScore(t.severity, t.confidence)}</span></div>
                <div className="mt-1.5"><ProgressBar value={priorityScore(t.severity, t.confidence)} color={t.severity === "Critical" ? "#ef4444" : t.severity === "High" ? "#f59e0b" : "#2563eb"} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Incident timeline */}
      <Card>
        <CardHeader title="Incident Timeline" subtitle="Latest correlated events with AI triage status" action={<Link to="/app/threats" className="text-xs text-blue-400 hover:underline">Full log</Link>} />
        <div className="p-5">
          <div className="relative ml-2 space-y-5 border-l-2 border-slate-700/60 pl-6">
            {store.alerts.slice(0, 5).map((a, i) => {
              const dot = a.severity === "Critical" ? "bg-red-500" : a.severity === "High" ? "bg-orange-500" : a.severity === "Medium" ? "bg-amber-400" : "bg-blue-400";
              return (
                <motion.div key={a.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }} className="relative">
                  <span className={`absolute -left-[31px] top-1 grid h-4 w-4 place-items-center rounded-full ${dot} ring-4 ring-[#172033]`}>
                    {a.severity === "Critical" && <span className={`absolute inset-0 rounded-full ${dot} animate-ping opacity-60`} />}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <SeverityBadge severity={a.severity} />
                    <span className="text-sm font-medium text-slate-200">{a.threatType}</span>
                    <AlertStatusBadge status={a.status} />
                    <span className="ml-auto font-mono text-xs text-slate-500">{a.time}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{a.infrastructureName} · {a.infraType} · assigned to {a.assignedTeam} · {a.confidence}% AI confidence</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Live Security Cameras */}
      <Card className="overflow-hidden">
        <CardHeader title="Live Security Cameras" subtitle="Real-time surveillance feeds" action={<Link to="/app/monitoring" className="text-xs text-blue-400 hover:underline">View all</Link>} />
        <div className="p-4">
          <CameraGrid limit={6} columns={3} />
        </div>
      </Card>

      {/* Team Activity */}
      <Card>
        <CardHeader title="Team Activity" subtitle={`${store.teamActivity.length} recent actions by ${new Set(store.teamActivity.map((t) => t.analyst)).size} operators`} action={<span className="flex items-center gap-1 text-xs text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-blink" /> live</span>} />
        <div className="divide-y divide-slate-700/50">
          {store.teamActivity.slice(0, 8).map((t) => (
            <div key={t.id} className="flex items-center gap-3 px-5 py-2.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white" style={{ background: t.avatarColor }}>{t.analyst.split(" ").map((n) => n[0]).join("")}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-200"><span className="font-semibold">{t.analyst}</span> <span className="text-slate-400">{t.action}</span> <span className="text-slate-300">{t.target}</span></p>
              </div>
              <span className="shrink-0 text-[10px] text-slate-500">{timeAgo(t.timestamp)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* AI Recommendations + Infra status */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="AI Recommendations" action={<Link to="/app/recommendations" className="text-xs text-blue-400 hover:underline">Open engine</Link>} />
          <div className="grid gap-3 p-4 sm:grid-cols-2">
            {topRecs.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-700/50 bg-[#0e1526] p-4">
                <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-blue-400" /><SeverityBadge severity={r.riskLevel} /></div>
                <p className="mt-2 text-sm font-medium text-white">{r.title}</p>
                <p className="mt-1 text-xs text-slate-400 line-clamp-2">{r.rootCause}</p>
                <div className="mt-3 flex items-center justify-between text-xs"><span className="text-slate-500">Confidence</span><span className="font-semibold text-blue-300">{r.confidence}%</span></div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Infrastructure Status" action={<Link to="/app/infrastructure" className="text-xs text-blue-400 hover:underline">Manage</Link>} />
          <div className="space-y-2 p-3">
            {store.infrastructures.slice(0, 6).map((i) => (
              <Link key={i.id} to="/app/infrastructure" className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-white/5">
                <div className="min-w-0"><p className="truncate text-sm text-slate-200">{i.name}</p><p className="text-xs text-slate-500">{i.type} · {i.location}</p></div>
                <StatusBadge status={i.status} />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
