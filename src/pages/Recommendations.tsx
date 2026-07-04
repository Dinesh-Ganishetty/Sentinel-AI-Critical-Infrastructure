import { useMemo, useState } from "react";
import { Sparkles, Users, BellRing, CheckCircle2, FileDown, Search, LayoutList, Columns3 } from "lucide-react";
import { useStore, actions } from "../lib/store";
import { useToast } from "../components/Toast";
import type { Recommendation } from "../lib/types";
import { PageHeader } from "../components/PageHeader";
import { Card, SeverityBadge, Button, ProgressBar } from "../components/ui";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";

const teams = ["Blue Team Alpha", "Incident Response", "OT Security", "SOC Tier-2", "Field Ops", "Cyber Defense"];
const statusCols: Recommendation["status"][] = ["Pending", "Assigned", "Resolved"];

export function RecommendationsPage() {
  const store = useStore();
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | Recommendation["status"]>("all");
  const [view, setView] = useState<"list" | "kanban">("list");

  const list = useMemo(() => store.recommendations.filter((r) =>
    (filter === "all" || r.status === filter) &&
    (q === "" || r.title.toLowerCase().includes(q.toLowerCase()) || r.infrastructureName.toLowerCase().includes(q.toLowerCase()))
  ).sort((a, b) => b.priority - a.priority), [store.recommendations, q, filter]);

  const act = (id: string, status: Recommendation["status"], msg: string) => {
    actions.setRecommendationStatus(id, status);
    if (status === "Resolved") {
      const r = store.recommendations.find((x) => x.id === id);
      if (r) actions.setAlertStatus(r.alertId, "Resolved");
    }
    if (status === "Assigned") {
      const r = store.recommendations.find((x) => x.id === id);
      if (r) actions.assignAlert(r.alertId, teams[Math.floor(Math.random() * teams.length)]);
    }
    toast(msg, "success");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="AI Recommendation Engine" subtitle="Root-cause analysis and prioritized remediation for every alert." />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search recommendations…" className="w-full rounded-lg border border-slate-700 bg-[#172033] py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-blue-500" />
        </div>
        <div className="flex gap-2">
          {(["all", "Pending", "Assigned", "Resolved"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("rounded-lg px-3 py-2 text-xs font-medium transition", filter === f ? "bg-blue-600 text-white" : "bg-[#172033] text-slate-400 hover:text-white")}>{f === "all" ? "All" : f}</button>
          ))}
        </div>
        <div className="flex overflow-hidden rounded-lg border border-slate-700 bg-[#172033]">
          <button onClick={() => setView("list")} className={cn("flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition", view === "list" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white")}><LayoutList className="h-3.5 w-3.5" /> List</button>
          <button onClick={() => setView("kanban")} className={cn("flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition", view === "kanban" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white")}><Columns3 className="h-3.5 w-3.5" /> Kanban</button>
        </div>
      </div>

      {view === "list" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.slice(0, 20).map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-500/15 text-blue-400"><Sparkles className="h-5 w-5" /></div>
                  <div><p className="font-semibold text-white">{r.title}</p><p className="text-xs text-slate-400">{r.infrastructureName}</p></div>
                </div>
                <SeverityBadge severity={r.riskLevel} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <Field label="Root Cause" value={r.rootCause} />
                <Field label="Estimated Impact" value={r.estimatedImpact} />
              </div>

              <div className="mt-3">
                <p className="mb-1.5 text-xs font-medium text-slate-400">Recommended Actions</p>
                <ul className="space-y-1.5">
                  {r.actions.map((a, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" /> {a}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div><div className="flex items-center justify-between text-xs"><span className="text-slate-400">Priority</span><span className="font-semibold text-white">{r.priority}/100</span></div><ProgressBar value={r.priority} color="#ef4444" className="mt-1" /></div>
                <div><div className="flex items-center justify-between text-xs"><span className="text-slate-400">AI Confidence</span><span className="font-semibold text-blue-300">{r.confidence}%</span></div><ProgressBar value={r.confidence} color="#2563eb" className="mt-1" /></div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-700/50 pt-4">
                <Button size="sm" variant="subtle" onClick={() => act(r.id, "Assigned", "Team assigned")}><Users className="h-3.5 w-3.5" /> Assign</Button>
                <Button size="sm" variant="subtle" onClick={() => toast("Stakeholders notified", "info")}><BellRing className="h-3.5 w-3.5" /> Notify</Button>
                <Button size="sm" variant="success" onClick={() => act(r.id, "Resolved", "Marked resolved")}><CheckCircle2 className="h-3.5 w-3.5" /> Resolve</Button>
                <Button size="sm" variant="outline" onClick={() => toast("Report generated", "info")}><FileDown className="h-3.5 w-3.5" /> Report</Button>
                <span className={cn("ml-auto self-center rounded-md px-2 py-0.5 text-[10px] font-semibold", r.status === "Resolved" ? "bg-emerald-500/15 text-emerald-300" : r.status === "Assigned" ? "bg-blue-500/15 text-blue-300" : "bg-amber-500/15 text-amber-300")}>{r.status}</span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {statusCols.map((col) => {
            const items = list.filter((r) => r.status === col);
            const color = col === "Resolved" ? "#10b981" : col === "Assigned" ? "#2563eb" : "#f59e0b";
            return (
              <div key={col} className="rounded-xl border border-slate-700/50 bg-[#0e1526]/50 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: color }} /><span className="text-sm font-semibold text-white">{col}</span></div>
                  <span className="rounded-full bg-slate-700 px-2 py-0.5 text-[10px] font-semibold text-slate-300">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.slice(0, 8).map((r) => (
                    <motion.div key={r.id} layout className="rounded-lg border border-slate-700 bg-[#172033] p-3 transition hover:border-slate-600">
                      <div className="flex items-center justify-between"><SeverityBadge severity={r.riskLevel} /><span className="text-[10px] font-semibold text-slate-500">#{r.priority}</span></div>
                      <p className="mt-2 text-xs font-medium text-white">{r.title}</p>
                      <p className="mt-0.5 text-[10px] text-slate-500">{r.infrastructureName}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <ProgressBar value={r.confidence} color="#2563eb" className="flex-1" />
                        <span className="text-[10px] font-semibold text-blue-300">{r.confidence}%</span>
                      </div>
                    </motion.div>
                  ))}
                  {items.length === 0 && <p className="py-8 text-center text-xs text-slate-600">No items</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#0e1526] p-3">
      <p className="text-[10px] uppercase text-slate-500">{label}</p>
      <p className="mt-0.5 text-slate-200">{value}</p>
    </div>
  );
}
