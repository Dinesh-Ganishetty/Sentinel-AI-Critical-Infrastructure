// ---------- Live event feed with animated entries ----------
import { AnimatePresence, motion } from "framer-motion";
import { ShieldAlert, Cpu, Wifi, Zap, Activity } from "lucide-react";
import { useStore } from "../lib/store";
import { timeAgo } from "../lib/simulator";
import { SeverityBadge } from "./ui";

const catIcon: Record<string, any> = { Cyber: ShieldAlert, Equipment: Cpu, Operational: Wifi, Environmental: Zap };

export function LiveFeed({ limit = 8 }: { limit?: number }) {
  const store = useStore();
  const items = store.alerts.slice(0, limit);
  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {items.map((a) => {
          const Icon = catIcon[a.category] ?? Activity;
          return (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, x: -16, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="flex items-center gap-3 rounded-lg border border-slate-700/40 bg-[#0e1526] px-3 py-2.5"
            >
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-500/10 text-blue-400"><Icon className="h-4 w-4" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><SeverityBadge severity={a.severity} /><span className="truncate text-xs font-medium text-slate-200">{a.threatType}</span></div>
                <p className="truncate text-[11px] text-slate-500">{a.infrastructureName} · {timeAgo(a.timestamp)}</p>
              </div>
              <span className="shrink-0 text-[10px] font-semibold text-blue-300">{a.confidence}%</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
