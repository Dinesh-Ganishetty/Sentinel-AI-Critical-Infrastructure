import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Cpu, Thermometer, Zap, Wifi, Brain, Server, Grid3x3, LayoutGrid } from "lucide-react";
import { useStore, actions } from "../lib/store";
import { useAuth } from "../context/AuthContext";
import type { Infrastructure, InfraType } from "../lib/types";
import { PageHeader } from "../components/PageHeader";
import { Card, StatusBadge, ProgressBar, Button, Modal, Input, Select, Sparkline } from "../components/ui";
import { cn } from "../utils/cn";

const types: InfraType[] = ["Hospital", "Airport", "Factory", "Bank", "Power Plant", "Water Supply", "Data Center"];
const empty = { name: "", type: "Hospital" as InfraType, location: "", healthScore: 90 };

export function InfrastructurePage() {
  const store = useStore();
  const { user } = useAuth();
  const canEdit = user?.role === "Admin" || user?.role === "Operator";
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [view, setView] = useState<"grid" | "heatmap">("grid");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Infrastructure | null>(null);
  const [form, setForm] = useState(empty);

  const filtered = useMemo(() => store.infrastructures.filter((i) =>
    (typeFilter === "all" || i.type === typeFilter) &&
    (i.name.toLowerCase().includes(q.toLowerCase()) || i.location.toLowerCase().includes(q.toLowerCase()))
  ), [store.infrastructures, q, typeFilter]);

  function openAdd() { setEditing(null); setForm(empty); setModalOpen(true); }
  function openEdit(i: Infrastructure) { setEditing(i); setForm({ name: i.name, type: i.type, location: i.location, healthScore: i.healthScore }); setModalOpen(true); }
  function save() {
    if (editing) actions.updateInfrastructure(editing.id, { ...form, status: form.healthScore >= 80 ? "Healthy" : form.healthScore >= 55 ? "Warning" : "Critical" });
    else actions.addInfrastructure({ ...form, status: form.healthScore >= 80 ? "Healthy" : form.healthScore >= 55 ? "Warning" : "Critical" });
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Infrastructure"
        subtitle={`${store.infrastructures.length} sites monitored across ${new Set(store.infrastructures.map((i) => i.location)).size} locations`}
        action={canEdit && <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Infrastructure</Button>}
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or location…" className="w-full rounded-lg border border-slate-700 bg-[#172033] py-2.5 pl-9 pr-3 text-sm text-white outline-none focus:border-blue-500" />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-slate-700 bg-[#172033] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500">
          <option value="all">All Types</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <div className="flex overflow-hidden rounded-lg border border-slate-700 bg-[#172033]">
          <button onClick={() => setView("grid")} className={cn("flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition", view === "grid" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white")}><LayoutGrid className="h-3.5 w-3.5" /> Grid</button>
          <button onClick={() => setView("heatmap")} className={cn("flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition", view === "heatmap" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white")}><Grid3x3 className="h-3.5 w-3.5" /> Heatmap</button>
        </div>
      </div>

      {view === "heatmap" ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-700 px-5 py-3">
            <p className="text-sm font-semibold text-white">Infrastructure Heatmap</p>
            <div className="flex items-center gap-3 text-[10px] text-slate-400">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Healthy</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" /> Warning</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" /> Critical</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 p-4 sm:grid-cols-5 lg:grid-cols-7">
            {filtered.map((i) => (
              <div key={i.id} className="group relative">
                <div className="relative flex aspect-square flex-col items-center justify-center rounded-lg border border-slate-700/50 p-2 text-center transition hover:scale-105"
                  style={{ background: i.status === "Healthy" ? "rgba(16,185,129,0.15)" : i.status === "Warning" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)" }}>
                  {i.status === "Critical" && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500 animate-blink" />}
                  <p className="text-lg font-bold" style={{ color: i.status === "Healthy" ? "#10b981" : i.status === "Warning" ? "#f59e0b" : "#ef4444" }}>{i.healthScore}</p>
                  <p className="mt-0.5 truncate text-[9px] font-medium text-slate-300">{i.type}</p>
                </div>
                <p className="mt-1 truncate text-[10px] text-slate-500">{i.name}</p>
              </div>
            ))}
            {filtered.length === 0 && <p className="col-span-full py-12 text-center text-slate-500">No infrastructure matches your filters.</p>}
          </div>
        </Card>
      ) : (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((i) => (
          <Card key={i.id} className="p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-500/15 text-blue-400"><Server className="h-5 w-5" /></div>
                <div>
                  <p className="font-semibold text-white">{i.name}</p>
                  <p className="text-xs text-slate-400">{i.type} · {i.location}</p>
                </div>
              </div>
              <StatusBadge status={i.status} />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Health Score</p>
                <p className="text-2xl font-bold text-white">{i.healthScore}<span className="text-sm text-slate-400">/100</span></p>
              </div>
              <Sparkline data={i.history} width={110} height={40} color={i.status === "Healthy" ? "#10b981" : i.status === "Warning" ? "#f59e0b" : "#ef4444"} />
            </div>
            <ProgressBar value={i.healthScore} color={i.status === "Healthy" ? "#10b981" : i.status === "Warning" ? "#f59e0b" : "#ef4444"} className="mt-2" />

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <Metric icon={Thermometer} label="Temp" value={`${i.temperature}°C`} />
              <Metric icon={Cpu} label="CPU" value={`${i.cpu}%`} />
              <Metric icon={Zap} label="Power" value={`${i.power}%`} />
              <Metric icon={Wifi} label="Network" value={`${i.network} Mbps`} />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-700/50 pt-3">
              <span className="flex items-center gap-1.5 text-xs text-slate-400"><Brain className="h-3.5 w-3.5 text-blue-400" /> AI {i.aiConfidence}% · {i.devicesOnline}/{i.devicesTotal} online</span>
              {canEdit && (
                <div className="flex gap-1">
                  <button onClick={() => openEdit(i)} className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white/5 hover:text-blue-400"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => actions.deleteInfrastructure(i.id)} className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white/5 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              )}
            </div>
            <p className="mt-2 text-right text-[10px] text-slate-600">Updated {i.lastUpdated}</p>
          </Card>
        ))}
        {filtered.length === 0 && <p className="col-span-full py-12 text-center text-slate-500">No infrastructure matches your filters.</p>}
      </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Infrastructure" : "Add Infrastructure"}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="St. Mary Medical Center" />
          <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as InfraType })}>{types.map((t) => <option key={t}>{t}</option>)}</Select>
          <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="New York, US" />
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-400">Health Score: {form.healthScore}</label>
            <input type="range" min={0} max={100} value={form.healthScore} onChange={(e) => setForm({ ...form, healthScore: +e.target.value })} className="w-full accent-blue-600" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={!form.name || !form.location}>{editing ? "Save changes" : "Create"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-[#0e1526] px-2.5 py-2">
      <Icon className="h-4 w-4 text-slate-400" />
      <div><p className="text-[10px] text-slate-500">{label}</p><p className="font-medium text-slate-200">{value}</p></div>
    </div>
  );
}
