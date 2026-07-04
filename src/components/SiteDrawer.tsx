// ---------- Animated EKG heartbeat line + site detail drawer ----------
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Thermometer, Cpu, Zap, Wifi, AlertTriangle, Server, Brain } from "lucide-react";
import type { Infrastructure } from "../lib/types";
import { useStore } from "../lib/store";
import { ProgressBar, StatusBadge, Card, CardHeader } from "./ui";
import { LineChart } from "./charts";

/* Animated EKG heartbeat SVG path */
export function Heartbeat({ color = "#10b981", speed = 2 }: { color?: string; speed?: number }) {
  // classic QRS complex waveform
  const path = "M0,50 L40,50 L45,50 L50,20 L55,80 L60,40 L65,50 L100,50 L140,50 L145,50 L150,20 L155,80 L160,40 L165,50 L200,50";
  return (
    <div className="relative h-12 w-full overflow-hidden">
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <motion.path
          d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.3 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0.3, 1, 0.3] }}
          transition={{ duration: speed, repeat: Infinity, ease: "easeInOut" }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
    </div>
  );
}

/* Site detail drawer — drill down into a single infrastructure */
export function SiteDrawer({ site, onClose }: { site: Infrastructure | null; onClose: () => void }) {
  const store = useStore();
  const [cpuHistory, setCpuHistory] = useState<number[]>(site?.history ?? []);
  useEffect(() => {
    if (!site) return;
    const t = setInterval(() => setCpuHistory((h) => [...h.slice(1), Math.max(5, Math.min(100, h[h.length - 1] + (Math.random() * 10 - 5)))]), 1500);
    return () => clearInterval(t);
  }, [site]);

  const alerts = site ? store.alerts.filter((a) => a.infrastructureId === site.id).slice(0, 6) : [];

  return (
    <AnimatePresence>
      {site && (
        <div className="fixed inset-0 z-[180]">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <motion.aside
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="absolute right-0 top-0 h-full w-full max-w-lg overflow-y-auto border-l border-slate-700 bg-[#0f1729] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700 bg-[#0f1729]/95 px-6 py-4 backdrop-blur">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-500/15 text-blue-400"><Server className="h-6 w-6" /></div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{site.name}</h3>
                  <p className="text-xs text-slate-400">{site.type} · {site.location}</p>
                </div>
              </div>
              <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-700 text-slate-400 hover:bg-white/5 hover:text-white"><X className="h-4 w-4" /></button>
            </div>

            <div className="space-y-5 p-6">
              {/* status + heartbeat */}
              <div className="rounded-xl border border-slate-700/50 bg-[#172033] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-400">Current Status</p>
                    <div className="mt-1"><StatusBadge status={site.status} /></div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Health</p>
                    <p className="text-2xl font-bold text-white">{site.healthScore}<span className="text-sm text-slate-500">/100</span></p>
                  </div>
                </div>
                <div className="mt-3"><Heartbeat color={site.status === "Healthy" ? "#10b981" : site.status === "Warning" ? "#f59e0b" : "#ef4444"} speed={site.status === "Critical" ? 1.2 : 2} /></div>
              </div>

              {/* gauges */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Thermometer, l: "Temperature", v: `${site.temperature}°C`, p: (site.temperature / 82) * 100, c: "#ef4444" },
                  { icon: Cpu, l: "CPU Load", v: `${site.cpu}%`, p: site.cpu, c: "#2563eb" },
                  { icon: Zap, l: "Power", v: `${site.power}%`, p: site.power, c: "#f59e0b" },
                  { icon: Wifi, l: "Network", v: `${site.network} Mbps`, p: (site.network / 9900) * 100, c: "#06b6d4" },
                ].map((m) => (
                  <div key={m.l} className="rounded-xl border border-slate-700/50 bg-[#172033] p-3">
                    <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 text-slate-400"><m.icon className="h-3.5 w-3.5" /> {m.l}</span><span className="font-semibold text-white">{m.v}</span></div>
                    <ProgressBar value={m.p} color={m.c} className="mt-2" />
                  </div>
                ))}
              </div>

              {/* CPU live chart */}
              <Card>
                <CardHeader title="CPU Load (live)" action={<span className="text-xs text-emerald-400">real-time</span>} />
                <div className="h-40 p-3"><LineChart labels={cpuHistory.map((_, i) => `${i}s`)} data={cpuHistory} color="#2563eb" /></div>
              </Card>

              {/* AI summary */}
              <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
                <div className="flex items-center gap-2"><Brain className="h-4 w-4 text-blue-400" /><p className="text-xs font-semibold uppercase tracking-wide text-blue-300">AI Analysis</p><span className="ml-auto rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200">Confidence {site.aiConfidence}%</span></div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {site.status === "Critical" ? "Anomalous behavior detected. Immediate investigation recommended." :
                   site.status === "Warning" ? "Minor deviations observed. AI is monitoring — no action needed yet." :
                   "All systems nominal. Predictive models indicate stable operation for the next 7 days."}
                </p>
              </div>

              {/* recent alerts for this site */}
              <Card>
                <CardHeader title="Recent Alerts" subtitle={`${alerts.length} alerts`} />
                <div className="divide-y divide-slate-700/50">
                  {alerts.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate-500">No recent alerts</p>}
                  {alerts.map((a) => (
                    <div key={a.id} className="flex items-center justify-between px-5 py-3">
                      <div>
                        <div className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${a.severity === "Critical" ? "bg-red-500" : a.severity === "High" ? "bg-orange-500" : "bg-amber-400"}`} /><span className="text-sm text-slate-200">{a.threatType}</span></div>
                        <p className="mt-0.5 text-xs text-slate-500">{a.time} · {a.assignedTeam}</p>
                      </div>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${a.status === "Resolved" ? "bg-emerald-500/15 text-emerald-300" : a.status === "Investigating" ? "bg-amber-500/15 text-amber-300" : "bg-red-500/15 text-red-300"}`}>{a.status}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {site.status === "Critical" && (
                <button className="w-full rounded-lg bg-red-500 py-3 text-sm font-semibold text-white transition hover:bg-red-400">
                  <AlertTriangle className="mr-2 inline h-4 w-4" /> Escalate Incident
                </button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
