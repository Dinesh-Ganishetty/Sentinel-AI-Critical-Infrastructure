// ---------- Demo Panel: trigger scripted incident scenarios ----------
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clapperboard, X, Play, AlertTriangle } from "lucide-react";
import { useStore, scenarios } from "../lib/store";
import { useToast } from "./Toast";
import { cn } from "../utils/cn";

export function DemoPanel() {
  const [open, setOpen] = useState(false);
  const store = useStore();
  const { toast } = useToast();

  const handleRun = (id: string) => {
    if (store.activeScenario) {
      toast("A scenario is already running — wait for it to complete", "warning");
      return;
    }
    scenarios.start(id);
    const sc = store.scenarios.find((s) => s.id === id);
    toast(`▶ Started: ${sc?.title}`, "info");
    setOpen(false);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-[150] flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-3 text-xs font-semibold text-white shadow-xl shadow-violet-600/40"
      >
        <Clapperboard className="h-4 w-4" /> Demo Scenarios
      </motion.button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[180]">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }}
              className="absolute bottom-24 left-6 w-[440px] max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl border border-slate-700 bg-[#0f1729] shadow-2xl shadow-black/60"
            >
              <div className="flex items-center gap-3 border-b border-slate-700 bg-gradient-to-r from-violet-600/20 to-blue-600/10 px-4 py-3.5">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-600"><Clapperboard className="h-5 w-5 text-white" /></div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">Live Demo Scenarios</p>
                  <p className="text-[10px] text-slate-400">Trigger realistic incidents that unfold in real time</p>
                </div>
                <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-700 text-slate-400 hover:bg-white/5 hover:text-white"><X className="h-4 w-4" /></button>
              </div>

              <div className="max-h-80 space-y-2 overflow-y-auto p-4">
                {store.scenarios.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleRun(s.id)}
                    disabled={!!store.activeScenario}
                    className={cn(
                      "group flex w-full items-start gap-3 rounded-xl border border-slate-700 bg-[#1a2338] p-3 text-left transition",
                      !store.activeScenario && "hover:border-blue-500/40 hover:bg-[#1e2740]",
                      store.activeScenario && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <span className="text-2xl">{s.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">{s.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{s.description}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">{s.category}</span>
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">{s.steps.length} events</span>
                        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">{Math.round(s.steps[s.steps.length - 1].delay / 1000)}s</span>
                      </div>
                    </div>
                    <Play className="h-4 w-4 shrink-0 text-blue-400 opacity-0 transition group-hover:opacity-100" />
                  </button>
                ))}
              </div>

              {store.activeScenario && (
                <div className="flex items-center gap-2 border-t border-red-500/30 bg-red-500/5 px-4 py-3">
                  <AlertTriangle className="h-4 w-4 text-red-400" />
                  <p className="flex-1 text-xs text-red-200">Scenario running: {store.scenarios.find((s) => s.id === store.activeScenario?.id)?.title}</p>
                  <button onClick={() => { scenarios.stop(); toast("Scenario stopped", "warning"); }} className="rounded bg-red-500 px-2 py-1 text-[10px] font-semibold text-white hover:bg-red-400">Stop</button>
                </div>
              )}

              <div className="border-t border-slate-700 bg-[#0a0f1a] px-4 py-2.5 text-[10px] text-slate-500">
                Watch the dashboard — alerts, telemetry and team activity will update live as the scenario plays.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
