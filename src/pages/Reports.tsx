import { useState } from "react";
import { FileText, FileDown, Plus, FileSpreadsheet, ChevronRight, ChevronLeft, Check } from "lucide-react";
import { useStore, actions } from "../lib/store";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import type { Report } from "../lib/types";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader, Button, Modal } from "../components/ui";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";

const reportTypes: Report["type"][] = ["Incident", "Infrastructure", "Threat", "Maintenance"];
const timeRanges = ["Last 24 hours", "Last 7 days", "Last 30 days", "Last 90 days", "Year to date"];

// Build a CSV string from current store data and trigger a download.
function downloadCSV(rows: string[][], filename: string) {
  const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function ReportsPage() {
  const store = useStore();
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<Report["type"]>("Incident");
  const [step, setStep] = useState(0);
  const [timeRange, setTimeRange] = useState("Last 7 days");
  const [format, setFormat] = useState<"PDF" | "CSV" | "Both">("PDF");
  const [sections, setSections] = useState({ summary: true, charts: true, raw: false, recommendations: true });

  function openWizard(t: Report["type"] = "Incident") { setType(t); setStep(0); setOpen(true); }

  function generate() {
    const r: Report = {
      id: "rpt-" + Date.now(),
      title: `${type} Report — ${new Date().toLocaleDateString()}`,
      type,
      createdAt: new Date().toLocaleDateString(),
      author: user?.name || "System",
      size: `${(Math.random() * 3 + 0.5).toFixed(1)} MB`,
      summary: `Automated ${type.toLowerCase()} analysis (${timeRange}) · format ${format} · ${Object.entries(sections).filter(([, v]) => v).length} sections included.`,
    };
    actions.addReport(r);
    setOpen(false);
    toast(`${type} report generated`, "success");
  }

  function exportCSV(r: Report) {
    const header = ["Report", r.title];
    const meta = ["Type", r.type, "Author", r.author, "Created", r.createdAt];
    const alertRows = store.alerts.slice(0, 40).map((a) => [a.time, a.infrastructureName, a.threatType, a.severity, `${a.confidence}%`, a.status]);
    downloadCSV([header, meta, [], ["Time", "Infrastructure", "Threat", "Severity", "Confidence", "Status"], ...alertRows], `${r.title}.csv`);
    toast("CSV exported", "success");
  }

  function exportPDF(r: Report) {
    const w = window.open("", "_blank");
    if (!w) { toast("Popup blocked", "error"); return; }
    w.document.write(`<html><head><title>${r.title}</title><style>body{font-family:Inter,sans-serif;padding:40px;color:#0b1120}h1{color:#2563eb}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{border:1px solid #ddd;padding:8px;font-size:12px;text-align:left}</style></head><body>
      <h1>Sentinel AI — ${r.title}</h1><p><b>Type:</b> ${r.type} &nbsp; <b>Author:</b> ${r.author} &nbsp; <b>Date:</b> ${r.createdAt}</p><p>${r.summary}</p>
      <table><tr><th>Time</th><th>Infrastructure</th><th>Threat</th><th>Severity</th><th>Confidence</th><th>Status</th></tr>
      ${store.alerts.slice(0, 25).map((a) => `<tr><td>${a.time}</td><td>${a.infrastructureName}</td><td>${a.threatType}</td><td>${a.severity}</td><td>${a.confidence}%</td><td>${a.status}</td></tr>`).join("")}
      </table></body></html>`);
    w.document.close(); w.print();
    toast("PDF ready — use Save as PDF", "info");
  }

  const steps = ["Report Type", "Time Range", "Sections", "Format", "Review"];

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Generate and export incident, infrastructure, threat and maintenance reports." action={<Button onClick={() => openWizard()}><Plus className="h-4 w-4" /> New Report</Button>} />

      {/* Quick generate cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {reportTypes.map((t) => (
          <Card key={t} className="p-5 transition hover:-translate-y-0.5 hover:border-slate-600">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-500/15 text-blue-400"><FileText className="h-5 w-5" /></div>
            <p className="mt-3 font-semibold text-white">{t} Report</p>
            <p className="mt-1 text-xs text-slate-400">AI-compiled {t.toLowerCase()} summary.</p>
            <Button size="sm" variant="subtle" className="mt-3 w-full" onClick={() => openWizard(t)}>Start wizard</Button>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="Generated Reports" subtitle={`${store.reports.length} reports available`} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-700 bg-[#0e1526] text-xs uppercase text-slate-400"><tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Author</th><th className="px-4 py-3">Created</th><th className="px-4 py-3">Size</th><th className="px-4 py-3 text-right">Export</th></tr></thead>
            <tbody className="divide-y divide-slate-700/50">
              {store.reports.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><p className="font-medium text-slate-200">{r.title}</p><p className="max-w-xs truncate text-xs text-slate-500">{r.summary}</p></td>
                  <td className="px-4 py-3"><span className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-slate-300">{r.type}</span></td>
                  <td className="px-4 py-3 text-slate-400">{r.author}</td>
                  <td className="px-4 py-3 text-slate-400">{r.createdAt}</td>
                  <td className="px-4 py-3 text-slate-400">{r.size}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => exportPDF(r)}><FileDown className="h-3.5 w-3.5" /> PDF</Button>
                      <Button size="sm" variant="outline" onClick={() => exportCSV(r)}><FileSpreadsheet className="h-3.5 w-3.5" /> CSV</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Wizard */}
      <Modal open={open} onClose={() => setOpen(false)} title="Generate Report" wide>
        {/* Progress */}
        <div className="mb-6 flex items-center justify-between">
          {steps.map((s, i) => (
            <div key={s} className="flex flex-1 items-center">
              <div className={cn("grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition", i < step ? "bg-emerald-500 text-white" : i === step ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-400")}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <div className="ml-2 hidden sm:block"><p className={cn("text-xs font-medium", i === step ? "text-white" : "text-slate-400")}>{s}</p></div>
              {i < steps.length - 1 && <div className={cn("mx-3 h-0.5 flex-1", i < step ? "bg-emerald-500" : "bg-slate-700")} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="min-h-[220px] space-y-4">
            {step === 0 && (
              <div>
                <h4 className="mb-3 text-sm font-semibold text-white">Choose report type</h4>
                <div className="grid grid-cols-2 gap-3">
                  {reportTypes.map((t) => (
                    <button key={t} onClick={() => setType(t)} className={cn("rounded-xl border p-4 text-left transition", type === t ? "border-blue-500 bg-blue-500/10" : "border-slate-700 bg-[#0e1526] hover:border-slate-600")}>
                      <FileText className={cn("h-5 w-5", type === t ? "text-blue-400" : "text-slate-400")} />
                      <p className="mt-2 text-sm font-semibold text-white">{t}</p>
                      <p className="text-xs text-slate-500">AI-compiled {t.toLowerCase()} analysis</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 1 && (
              <div>
                <h4 className="mb-3 text-sm font-semibold text-white">Select time range</h4>
                <div className="space-y-2">
                  {timeRanges.map((tr) => (
                    <button key={tr} onClick={() => setTimeRange(tr)} className={cn("flex w-full items-center justify-between rounded-lg border px-4 py-3 text-sm transition", timeRange === tr ? "border-blue-500 bg-blue-500/10 text-white" : "border-slate-700 bg-[#0e1526] text-slate-300 hover:border-slate-600")}>
                      <span>{tr}</span>
                      {timeRange === tr && <Check className="h-4 w-4 text-blue-400" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div>
                <h4 className="mb-3 text-sm font-semibold text-white">Include sections</h4>
                <div className="space-y-2">
                  {(Object.keys(sections) as (keyof typeof sections)[]).map((k) => (
                    <label key={k} className="flex items-center justify-between rounded-lg border border-slate-700 bg-[#0e1526] px-4 py-3 text-sm">
                      <span className="capitalize text-slate-200">{k === "raw" ? "Raw Data Table" : k === "charts" ? "Charts & Graphs" : k}</span>
                      <input type="checkbox" checked={sections[k]} onChange={(e) => setSections({ ...sections, [k]: e.target.checked })} className="h-4 w-4 accent-blue-600" />
                    </label>
                  ))}
                </div>
              </div>
            )}
            {step === 3 && (
              <div>
                <h4 className="mb-3 text-sm font-semibold text-white">Export format</h4>
                <div className="grid grid-cols-3 gap-3">
                  {(["PDF", "CSV", "Both"] as const).map((f) => (
                    <button key={f} onClick={() => setFormat(f)} className={cn("rounded-xl border p-4 text-center transition", format === f ? "border-blue-500 bg-blue-500/10" : "border-slate-700 bg-[#0e1526] hover:border-slate-600")}>
                      {f === "PDF" ? <FileDown className="mx-auto h-6 w-6 text-blue-400" /> : f === "CSV" ? <FileSpreadsheet className="mx-auto h-6 w-6 text-emerald-400" /> : <div className="flex justify-center gap-1"><FileDown className="h-5 w-5 text-blue-400" /><FileSpreadsheet className="h-5 w-5 text-emerald-400" /></div>}
                      <p className="mt-2 text-sm font-semibold text-white">{f}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 4 && (
              <div>
                <h4 className="mb-3 text-sm font-semibold text-white">Review & generate</h4>
                <div className="space-y-2 rounded-xl border border-slate-700 bg-[#0e1526] p-4 text-sm">
                  <div className="flex justify-between"><span className="text-slate-400">Type</span><span className="font-semibold text-white">{type}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Time range</span><span className="font-semibold text-white">{timeRange}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Format</span><span className="font-semibold text-white">{format}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Sections</span><span className="font-semibold text-white">{Object.entries(sections).filter(([, v]) => v).length} selected</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Sites</span><span className="font-semibold text-white">{store.infrastructures.length}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Alerts</span><span className="font-semibold text-white">{store.alerts.length}</span></div>
                </div>
                <p className="mt-3 rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-slate-300">
                  Sentinel AI will compile the report using live telemetry and AI-scored findings.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex justify-between">
          <Button variant="outline" onClick={() => (step === 0 ? setOpen(false) : setStep(step - 1))} disabled={step === 0}>
            <ChevronLeft className="h-3.5 w-3.5" /> Back
          </Button>
          {step < steps.length - 1 ? (
            <Button onClick={() => setStep(step + 1)}>Next <ChevronRight className="h-3.5 w-3.5" /></Button>
          ) : (
            <Button variant="success" onClick={generate}><Check className="h-3.5 w-3.5" /> Generate Report</Button>
          )}
        </div>
      </Modal>
    </div>
  );
}
