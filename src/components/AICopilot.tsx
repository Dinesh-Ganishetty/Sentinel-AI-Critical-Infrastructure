// ---------- Sentinel Copilot: an on-page AI assistant ----------
// Uses live store data + a rule-based NLP responder (no external API).
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Send, Bot } from "lucide-react";
import { useStore, useStats } from "../lib/store";
import { priorityScore } from "../lib/simulator";
import { cn } from "../utils/cn";

interface Msg { role: "user" | "ai"; text: string; }

const suggestions = [
  "What are the top critical threats?",
  "Which sites are at risk?",
  "Summarize system health",
  "How many alerts today?",
];

export function AICopilot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "ai", text: "Hi, I'm Sentinel Copilot. Ask me about threats, infrastructure health, or recommendations." },
  ]);
  const store = useStore();
  const stats = useStats();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  // Rule-based analytics over live data.
  function respond(qRaw: string): string {
    const q = qRaw.toLowerCase();
    if (/critical|top threat|worst/.test(q)) {
      const top = [...store.alerts].filter((a) => a.status !== "Resolved")
        .sort((a, b) => priorityScore(b.severity, b.confidence) - priorityScore(a.severity, a.confidence)).slice(0, 3);
      return `Top priority threats right now:\n${top.map((t, i) => `${i + 1}. ${t.threatType} — ${t.infrastructureName} (${t.severity}, ${t.confidence}% conf.)`).join("\n")}`;
    }
    if (/at risk|risk|failing|fail/.test(q)) {
      const risky = [...store.infrastructures].sort((a, b) => a.healthScore - b.healthScore).slice(0, 3);
      return `Highest-risk sites:\n${risky.map((r) => `• ${r.name} — health ${r.healthScore}/100 (${r.status})`).join("\n")}`;
    }
    if (/health|status|overview|summary/.test(q)) {
      return `System summary: ${stats.totalInfrastructure} sites, avg health ${stats.avgHealth}%. ${stats.criticalAlerts} critical alerts active, ${stats.resolvedAlerts} resolved. AI threat score is ${stats.threatScore}/100 (${stats.threatScore > 60 ? "elevated" : stats.threatScore > 35 ? "moderate" : "nominal"}).`;
    }
    if (/alert|today|how many/.test(q)) {
      return `There are ${stats.totalAlerts} total alerts, of which ${stats.criticalAlerts} are critical and unresolved. Devices online: ${stats.devicesOnline.toLocaleString()} of ${stats.totalDevices.toLocaleString()}.`;
    }
    if (/recommend|action|fix|remediat/.test(q)) {
      const r = store.recommendations[0];
      return r ? `Top recommendation: "${r.title}"\nRoot cause: ${r.rootCause}\nAction: ${r.actions[0]}\nConfidence: ${r.confidence}%` : "No recommendations available.";
    }
    if (/hello|hi|hey/.test(q)) return "Hello! Ask me about threats, site health, alerts, or recommendations.";
    return `I analyzed live telemetry: ${stats.totalInfrastructure} sites monitored, ${stats.criticalAlerts} critical alerts, threat score ${stats.threatScore}/100. Try asking about "top threats" or "sites at risk".`;
  }

  function send(text: string) {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "ai", text: respond(text) }]);
      setTyping(false);
    }, 650);
  }

  return (
    <>
      {/* Floating launcher */}
      <motion.button
        whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-[150] grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 shadow-xl shadow-blue-600/40"
      >
        <span className="absolute inset-0 rounded-full bg-blue-500/40 animate-ping" style={{ animationDuration: "3s" }} />
        {open ? <X className="relative h-6 w-6 text-white" /> : <Sparkles className="relative h-6 w-6 text-white" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }}
            className="fixed bottom-24 right-6 z-[150] flex h-[520px] w-[360px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0f1729] shadow-2xl shadow-black/60"
          >
            <div className="flex items-center gap-3 border-b border-slate-700 bg-gradient-to-r from-blue-600/20 to-transparent px-4 py-3.5">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700"><Bot className="h-5 w-5 text-white" /></div>
              <div>
                <p className="text-sm font-semibold text-white">Sentinel Copilot</p>
                <p className="flex items-center gap-1 text-[10px] text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-blink" /> Online · live data</p>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {msgs.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed", m.role === "user" ? "bg-blue-600 text-white" : "bg-[#1a2338] text-slate-200")}>{m.text}</div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start"><div className="flex gap-1 rounded-2xl bg-[#1a2338] px-4 py-3"><Dot d={0} /><Dot d={0.15} /><Dot d={0.3} /></div></div>
              )}
              <div ref={endRef} />
            </div>

            {msgs.length <= 1 && (
              <div className="flex flex-wrap gap-2 px-4 pb-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-700 bg-[#1a2338] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-blue-500/40 hover:text-white">{s}</button>
                ))}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 border-t border-slate-700 p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Sentinel Copilot…" className="flex-1 rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
              <button type="submit" className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-500"><Send className="h-4 w-4" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Dot({ d }: { d: number }) {
  return <motion.span className="h-1.5 w-1.5 rounded-full bg-slate-400" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: d }} />;
}
