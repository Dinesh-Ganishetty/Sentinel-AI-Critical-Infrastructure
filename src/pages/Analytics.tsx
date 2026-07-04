import { useStore } from "../lib/store";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader, ProgressBar } from "../components/ui";
import { BarChart, MultiLineChart, RadarChart } from "../components/charts";
import { AlertTriangle, TrendingDown, Wrench, Battery } from "lucide-react";

const labels7 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const labels12 = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);

export function AnalyticsPage() {
  const store = useStore();

  // Failure probability per site (derived from health)
  const failureRisk = store.infrastructures
    .map((i) => ({ name: i.name, type: i.type, risk: Math.round(100 - i.healthScore + Math.random() * 8) }))
    .sort((a, b) => b.risk - a.risk)
    .slice(0, 6);

  // Maintenance predictions
  const maintenance = store.infrastructures.slice(0, 6).map((i) => ({
    name: i.name,
    days: Math.max(1, Math.round((i.healthScore / 100) * 40)),
    urgency: i.healthScore < 60 ? "High" : i.healthScore < 80 ? "Medium" : "Low",
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Predictive Analytics" subtitle="AI forecasts of failures, maintenance windows and consumption." />

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: AlertTriangle, l: "Avg Failure Probability", v: `${Math.round(failureRisk.reduce((n, f) => n + f.risk, 0) / failureRisk.length)}%`, c: "text-red-400 bg-red-500/15" },
          { icon: TrendingDown, l: "Predicted Downtime (30d)", v: "4.2 hrs", c: "text-amber-400 bg-amber-500/15" },
          { icon: Wrench, l: "Maintenance Due (7d)", v: maintenance.filter((m) => m.days <= 7).length, c: "text-blue-400 bg-blue-500/15" },
          { icon: Battery, l: "Energy Efficiency", v: "92.4%", c: "text-emerald-400 bg-emerald-500/15" },
        ].map((k) => (
          <Card key={k.l} className="p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-slate-400">{k.l}</p><p className="mt-1 text-xl font-bold text-white">{k.v}</p></div>
              <div className={`grid h-10 w-10 place-items-center rounded-lg ${k.c}`}><k.icon className="h-5 w-5" /></div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Failure Probability" subtitle="Top at-risk sites" />
          <div className="space-y-3 p-4">
            {failureRisk.map((f) => (
              <div key={f.name}>
                <div className="flex items-center justify-between text-sm"><span className="truncate text-slate-200">{f.name}</span><span className="text-xs font-semibold text-slate-400">{f.risk}%</span></div>
                <ProgressBar value={f.risk} color={f.risk > 60 ? "#ef4444" : f.risk > 35 ? "#f59e0b" : "#10b981"} className="mt-1.5" />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Equipment Health Forecast (12w)" subtitle="Projected degradation" />
          <div className="h-64 p-4">
            <MultiLineChart labels={labels12} series={[
              { label: "Turbines", data: labels12.map((_, i) => 95 - i * 2.5 + Math.random() * 4), color: "#2563eb" },
              { label: "Cooling", data: labels12.map((_, i) => 90 - i * 3 + Math.random() * 4), color: "#f59e0b" },
              { label: "Power", data: labels12.map((_, i) => 98 - i * 1.6 + Math.random() * 3), color: "#10b981" },
            ]} />
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Energy Consumption (7d)" subtitle="MWh by day" />
          <div className="h-56 p-4"><BarChart labels={labels7} data={labels7.map(() => Math.round(40 + Math.random() * 55))} colors={labels7.map(() => "#f59e0b")} /></div>
        </Card>
        <Card>
          <CardHeader title="Downtime Prediction" subtitle="Risk profile" />
          <div className="h-56 p-4"><RadarChart labels={["Cyber", "Equipment", "Power", "Network", "Thermal"]} data={[70, 55, 40, 62, 48]} color="#ef4444" /></div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Maintenance Prediction" subtitle="Recommended service windows" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-700 bg-[#0e1526] text-xs uppercase text-slate-400"><tr><th className="px-4 py-3">Site</th><th className="px-4 py-3">Predicted service in</th><th className="px-4 py-3">Urgency</th><th className="px-4 py-3">Window</th></tr></thead>
            <tbody className="divide-y divide-slate-700/50">
              {maintenance.map((m) => (
                <tr key={m.name} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 text-slate-200">{m.name}</td>
                  <td className="px-4 py-3 text-slate-300">{m.days} days</td>
                  <td className="px-4 py-3"><span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${m.urgency === "High" ? "bg-red-500/15 text-red-300" : m.urgency === "Medium" ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>{m.urgency}</span></td>
                  <td className="px-4 py-3 text-slate-400">{new Date(Date.now() + m.days * 86400000).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Risk Matrix */}
      <Card>
        <CardHeader title="Risk Matrix" subtitle="Sites plotted by probability × impact" />
        <div className="relative h-80 p-6">
          {/* Grid quadrants */}
          <div className="absolute inset-6 grid grid-cols-2 grid-rows-2 gap-0.5 opacity-40">
            <div className="rounded-tl-lg bg-amber-500/10" />
            <div className="rounded-tr-lg bg-red-500/15" />
            <div className="rounded-bl-lg bg-emerald-500/10" />
            <div className="rounded-br-lg bg-amber-500/10" />
          </div>
          {/* Axis labels */}
          <div className="absolute inset-y-6 left-0 flex flex-col justify-between text-[10px] text-slate-500"><span>High probability</span><span>Low probability</span></div>
          <div className="absolute inset-x-6 bottom-0 flex justify-between text-[10px] text-slate-500"><span>Low impact</span><span>High impact</span></div>
          {/* Scatter points */}
          <div className="absolute inset-6">
            {store.infrastructures.map((i) => {
              const probability = 100 - i.healthScore;
              const impact = i.type === "Hospital" || i.type === "Power Plant" || i.type === "Data Center" ? 90 : i.type === "Bank" || i.type === "Airport" ? 75 : 55;
              const left = (impact / 100) * 100;
              const top = (probability / 100) * 100;
              const color = i.status === "Healthy" ? "#10b981" : i.status === "Warning" ? "#f59e0b" : "#ef4444";
              return (
                <div key={i.id} className="group absolute" style={{ left: `${left}%`, top: `${top}%`, transform: "translate(-50%, -50%)" }}>
                  <div className="relative">
                    <span className="block h-4 w-4 rounded-full ring-2 ring-[#0b1120]" style={{ background: color, boxShadow: `0 0 12px ${color}66` }} />
                    <span className="absolute inset-0 rounded-full animate-ping opacity-40" style={{ background: color }} />
                  </div>
                  <div className="absolute left-1/2 top-full mt-1 w-max -translate-x-1/2 whitespace-nowrap rounded bg-[#0e1526] px-1.5 py-0.5 text-[9px] text-slate-300 opacity-0 transition-opacity group-hover:opacity-100">{i.name}</div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
