// ---------- Operational Footer: live system HUD ----------
import { useEffect, useState } from "react";
import { Activity, Wifi, Database, Clock, Zap } from "lucide-react";
import { useStore } from "../lib/store";
import { cn } from "../utils/cn";

function formatUptime(ms: number) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function OperationalFooter() {
  const store = useStore();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 hidden border-t border-slate-800 bg-[#0a0f1a]/95 backdrop-blur lg:block">
      <div className="flex items-center gap-6 px-5 py-2 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-blink" /> LIVE
        </span>
        <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> Uptime {formatUptime(store.uptime)}</span>
        <span className="flex items-center gap-1.5"><Activity className="h-3 w-3" /> {store.dataFlowRate} evt/s</span>
        <span className="flex items-center gap-1.5"><Wifi className="h-3 w-3 text-blue-400" /> SSE: connected</span>
        <span className="flex items-center gap-1.5"><Database className="h-3 w-3" /> {store.alerts.length} alerts · {store.infrastructures.length} sites</span>
        <span className="flex items-center gap-1.5"><Zap className="h-3 w-3 text-amber-400" /> Telemetry: {Math.round(store.dataFlowRate * 0.4)} sensors/sec</span>
        <span className="ml-auto flex items-center gap-1.5 font-mono">
          {now.toLocaleTimeString()} UTC{now.getTimezoneOffset() <= 0 ? "+" : "-"}{Math.abs(now.getTimezoneOffset() / 60)}
        </span>
        <span className={cn("rounded border px-1.5 py-0.5 text-[10px] font-semibold", store.activeScenario ? "border-red-500/40 bg-red-500/10 text-red-300" : "border-slate-700 text-slate-500")}>
          {store.activeScenario ? `SCENARIO: ${store.scenarios.find((s) => s.id === store.activeScenario?.id)?.title ?? "ACTIVE"}` : "SCENARIO: idle"}
        </span>
      </div>
    </div>
  );
}
