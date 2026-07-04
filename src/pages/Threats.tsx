import { useMemo, useState } from "react";
import { Search, ChevronLeft, ChevronRight, ShieldAlert } from "lucide-react";
import { useStore, actions } from "../lib/store";
import type { Severity, AlertStatus } from "../lib/types";
import { PageHeader } from "../components/PageHeader";
import { Card, SeverityBadge, AlertStatusBadge, Button } from "../components/ui";
import { cn } from "../utils/cn";

const severities: (Severity | "all")[] = ["all", "Critical", "High", "Medium", "Low"];
const statuses: (AlertStatus | "all")[] = ["all", "Active", "Investigating", "Resolved"];
const PAGE = 10;

export function ThreatsPage() {
  const store = useStore();
  const [q, setQ] = useState("");
  const [sev, setSev] = useState<Severity | "all">("all");
  const [status, setStatus] = useState<AlertStatus | "all">("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return store.alerts.filter((a) =>
      (sev === "all" || a.severity === sev) &&
      (status === "all" || a.status === status) &&
      (q === "" || a.threatType.toLowerCase().includes(q.toLowerCase()) || a.infrastructureName.toLowerCase().includes(q.toLowerCase()))
    );
  }, [store.alerts, q, sev, status]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE, current * PAGE);

  const summary = {
    Critical: store.alerts.filter((a) => a.severity === "Critical" && a.status !== "Resolved").length,
    High: store.alerts.filter((a) => a.severity === "High" && a.status !== "Resolved").length,
    Active: store.alerts.filter((a) => a.status === "Active").length,
    Investigating: store.alerts.filter((a) => a.status === "Investigating").length,
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Threat Detection" subtitle="AI-scored threats across all monitored infrastructure." />

      {summary.Critical > 0 && (
        <div className="glow-critical flex items-center gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-400" />
          <p className="text-sm text-red-200"><span className="font-bold">{summary.Critical} critical threat{summary.Critical > 1 ? "s" : ""}</span> require immediate attention. AI has auto-triaged and assigned response teams.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[{ l: "Critical", v: summary.Critical, c: "text-red-400" }, { l: "High", v: summary.High, c: "text-orange-400" }, { l: "Active", v: summary.Active, c: "text-amber-400" }, { l: "Investigating", v: summary.Investigating, c: "text-blue-400" }].map((s) => (
          <Card key={s.l} className="p-4"><p className="text-xs text-slate-400">{s.l}</p><p className={cn("mt-1 text-2xl font-bold", s.c)}>{s.v}</p></Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search threats or infrastructure…" className="w-full rounded-lg border border-slate-700 bg-[#172033] py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-blue-500" />
        </div>
        <select value={sev} onChange={(e) => { setSev(e.target.value as any); setPage(1); }} className="rounded-lg border border-slate-700 bg-[#172033] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500">
          {severities.map((s) => <option key={s} value={s}>{s === "all" ? "All Severities" : s}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value as any); setPage(1); }} className="rounded-lg border border-slate-700 bg-[#172033] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500">
          {statuses.map((s) => <option key={s} value={s}>{s === "all" ? "All Statuses" : s}</option>)}
        </select>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-slate-700 bg-[#0e1526] text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Infrastructure</th>
                <th className="px-4 py-3">Threat Type</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assigned Team</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {rows.map((a) => (
                <tr key={a.id} className="transition hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-400">{a.time}</td>
                  <td className="px-4 py-3"><p className="font-medium text-slate-200">{a.infrastructureName}</p><p className="text-xs text-slate-500">{a.infraType}</p></td>
                  <td className="px-4 py-3 text-slate-200">{a.threatType}</td>
                  <td className="px-4 py-3"><SeverityBadge severity={a.severity} /></td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-700"><div className="h-full bg-blue-500" style={{ width: `${a.confidence}%` }} /></div><span className="text-xs text-slate-400">{a.confidence}%</span></div></td>
                  <td className="px-4 py-3"><AlertStatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-xs text-slate-400">{a.assignedTeam}</td>
                  <td className="px-4 py-3 text-right">
                    {a.status !== "Resolved" ? (
                      <div className="flex justify-end gap-1">
                        {a.status === "Active" && <Button size="sm" variant="subtle" onClick={() => actions.setAlertStatus(a.id, "Investigating")}>Investigate</Button>}
                        <Button size="sm" variant="success" onClick={() => actions.setAlertStatus(a.id, "Resolved")}>Resolve</Button>
                      </div>
                    ) : <span className="text-xs text-emerald-400">✓ Resolved</span>}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-500"><ShieldAlert className="mx-auto mb-2 h-8 w-8 opacity-40" />No threats match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-700 px-4 py-3 text-sm">
          <span className="text-slate-400">Showing {rows.length} of {filtered.length} threats</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={current === 1} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-700 text-slate-300 disabled:opacity-40 hover:bg-white/5"><ChevronLeft className="h-4 w-4" /></button>
            <span className="text-slate-400">Page {current} / {pages}</span>
            <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={current === pages} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-700 text-slate-300 disabled:opacity-40 hover:bg-white/5"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </Card>
    </div>
  );
}
