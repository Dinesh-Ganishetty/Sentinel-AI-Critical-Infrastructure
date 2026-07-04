import { useState } from "react";
import { Activity, Cpu, Thermometer, Zap, Wifi, Radio, Video } from "lucide-react";
import { useStore } from "../lib/store";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader, StatusBadge, ProgressBar } from "../components/ui";
import { LineChart } from "../components/charts";
import { Heartbeat, SiteDrawer } from "../components/SiteDrawer";
import { CameraGrid, CameraCountBadge } from "../components/CameraGrid";
import type { Infrastructure } from "../lib/types";

const labels24 = Array.from({ length: 24 }, (_, i) => `${i}:00`);

export function MonitoringPage() {
  const store = useStore();
  const [selected, setSelected] = useState<Infrastructure | null>(null);
  const counts = { Healthy: 0, Warning: 0, Critical: 0 };
  store.infrastructures.forEach((i) => counts[i.status]++);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Monitoring"
        subtitle="Real-time telemetry — values refresh every few seconds."
        action={<span className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300"><Radio className="h-3.5 w-3.5 animate-blink" /> Live stream active</span>}
      />

      {/* Status summary with heartbeats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { k: "Healthy" as const, c: "#10b981", speed: 3 },
          { k: "Warning" as const, c: "#f59e0b", speed: 2 },
          { k: "Critical" as const, c: "#ef4444", speed: 1.2 },
        ].map((s) => (
          <Card key={s.k} className="p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-slate-400">{s.k}</p><p className="mt-1 text-2xl font-bold" style={{ color: s.c }}>{counts[s.k]}</p></div>
              <Activity className="h-6 w-6" style={{ color: s.c }} />
            </div>
            <div className="mt-2"><Heartbeat color={s.c} speed={s.speed} /></div>
          </Card>
        ))}
      </div>

      {/* Network activity chart */}
      <Card>
        <CardHeader title="Network Activity (24h)" subtitle="Aggregate throughput Mbps" action={<span className="text-xs text-blue-400">live</span>} />
        <div className="h-56 p-4"><LineChart labels={labels24} data={store.networkTrend} color="#2563eb" /></div>
      </Card>

      {/* LIVE SECURITY CAMERAS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-500/15 text-blue-400"><Video className="h-5 w-5" /></div>
            <div>
              <h2 className="text-lg font-semibold text-white">Live Security Cameras</h2>
              <p className="text-xs text-slate-400">Real-time surveillance feeds from monitored sites · click to expand</p>
            </div>
          </div>
          <CameraCountBadge />
        </div>
        <CameraGrid limit={12} />
      </div>

      {/* Live cards grid — click to drill down */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {store.infrastructures.map((i) => (
          <button
            key={i.id}
            onClick={() => setSelected(i)}
            className="group text-left transition-transform hover:-translate-y-0.5"
          >
            <Card className="p-5 transition-colors group-hover:border-blue-500/40">
              <div className="flex items-start justify-between">
                <div><p className="font-semibold text-white">{i.name}</p><p className="text-xs text-slate-400">{i.type} · {i.location}</p></div>
                <StatusBadge status={i.status} />
              </div>
              <div className="mt-3"><Heartbeat color={i.status === "Healthy" ? "#10b981" : i.status === "Warning" ? "#f59e0b" : "#ef4444"} speed={i.status === "Critical" ? 1.2 : 2.4} /></div>
              <div className="mt-3 space-y-3">
                <LiveBar icon={Thermometer} label="Temperature" value={i.temperature} max={82} unit="°C" color="#ef4444" />
                <LiveBar icon={Cpu} label="CPU Load" value={i.cpu} max={100} unit="%" color="#2563eb" />
                <LiveBar icon={Zap} label="Power Usage" value={i.power} max={100} unit="%" color="#f59e0b" />
                <LiveBar icon={Wifi} label="Network" value={Math.round(i.network / 100)} max={99} unit="00 Mbps" color="#06b6d4" />
              </div>
              <p className="mt-3 text-right text-[11px] font-medium text-blue-400 opacity-0 transition-opacity group-hover:opacity-100">Click to drill down →</p>
            </Card>
          </button>
        ))}
      </div>

      <SiteDrawer site={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function LiveBar({ icon: Icon, label, value, max, unit, color }: { icon: any; label: string; value: number; max: number; unit: string; color: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-slate-400"><Icon className="h-3.5 w-3.5" /> {label}</span>
        <span className="font-semibold text-slate-200">{value}{unit}</span>
      </div>
      <ProgressBar value={Math.min(100, (value / max) * 100)} color={color} />
    </div>
  );
}
