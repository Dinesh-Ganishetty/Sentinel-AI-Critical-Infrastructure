// ---------- Reusable UI primitives (shadcn-style, Tailwind) ----------
import { forwardRef, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Severity, HealthStatus, AlertStatus } from "../lib/types";
import { cn } from "../utils/cn";

/* -------------------------------- Card ----------------------------------- */
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-xl border border-slate-700/50 bg-[#172033] shadow-lg shadow-black/20", className)} {...props}>
      {children}
    </div>
  );
}
export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-700/50 px-5 py-3.5">
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------- Button ---------------------------------- */
type BtnVariant = "primary" | "ghost" | "outline" | "danger" | "success" | "subtle";
type BtnSize = "sm" | "md" | "lg";
const btnStyles: Record<BtnVariant, string> = {
  primary: "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/25",
  ghost: "text-slate-300 hover:bg-white/5",
  outline: "border border-slate-600 text-slate-200 hover:bg-white/5 hover:border-slate-500",
  danger: "bg-red-500 text-white hover:bg-red-400",
  success: "bg-emerald-500 text-slate-950 hover:bg-emerald-400",
  subtle: "bg-white/5 text-slate-200 hover:bg-white/10",
};
const btnSizes: Record<BtnSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-sm",
};
export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: BtnSize }>(
  ({ variant = "primary", size = "md", className, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed",
        btnStyles[variant], btnSizes[size], className
      )}
      {...props}
    >
      {children}
    </button>
  )
);
Button.displayName = "Button";

/* -------------------------------- Badge ---------------------------------- */
export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const map: Record<Severity, string> = {
    Critical: "bg-red-500/15 text-red-300 border-red-500/40",
    High: "bg-orange-500/15 text-orange-300 border-orange-500/40",
    Medium: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    Low: "bg-sky-500/15 text-sky-300 border-sky-500/40",
  };
  return <span className={cn("rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide", map[severity], className)}>{severity}</span>;
}
export function StatusBadge({ status }: { status: HealthStatus }) {
  const map: Record<HealthStatus, string> = {
    Healthy: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
    Warning: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    Critical: "bg-red-500/15 text-red-300 border-red-500/40",
  };
  const dot: Record<HealthStatus, string> = { Healthy: "bg-emerald-400", Warning: "bg-amber-400", Critical: "bg-red-400" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", map[status])}>
      <span className={cn("h-1.5 w-1.5 rounded-full", dot[status], status === "Critical" && "animate-blink")} />
      {status}
    </span>
  );
}
export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  const map: Record<AlertStatus, string> = {
    Active: "bg-red-500/15 text-red-300 border-red-500/40",
    Investigating: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    Resolved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  };
  return <span className={cn("rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", map[status])}>{status}</span>;
}

/* ------------------------------ Progress --------------------------------- */
export function ProgressBar({ value, color = "#2563eb", className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-slate-700/70", className)}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </div>
  );
}

/* ------------------------------ Skeleton --------------------------------- */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-md", className)} />;
}

/* ------------------------------- Modal ----------------------------------- */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={cn("relative w-full rounded-2xl border border-slate-700 bg-[#172033] shadow-2xl", wide ? "max-w-2xl" : "max-w-md")}
      >
        <div className="flex items-center justify-between border-b border-slate-700 px-5 py-4">
          <h3 className="text-base font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-5">{children}</div>
      </motion.div>
    </div>
  );
}

/* ------------------------------- Input ----------------------------------- */
export function Input({ label, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-medium text-slate-400">{label}</span>}
      <input
        className={cn("w-full rounded-lg border border-slate-600 bg-[#0b1120] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30", className)}
        {...props}
      />
    </label>
  );
}
export function Select({ label, className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-xs font-medium text-slate-400">{label}</span>}
      <select
        className={cn("w-full rounded-lg border border-slate-600 bg-[#0b1120] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30", className)}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

/* ------------------------------- Toggle ---------------------------------- */
export function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-11 rounded-full transition", checked ? "bg-blue-600" : "bg-slate-600")}
    >
      <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

/* --------------------------- Page transition ----------------------------- */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------- Scroll reveal (landing) -------------------------- */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); obs.disconnect(); } }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("transition-all duration-700 ease-out", shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8", className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ----------------------------- Count up ---------------------------------- */
export function CountUp({ end, duration = 1600, decimals = 0, suffix = "", prefix = "" }: { end: number; duration?: number; decimals?: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          setVal(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [end, duration]);
  return <span ref={ref}>{prefix}{val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}

/* ----------------------------- Sparkline --------------------------------- */
export function Sparkline({ data, color = "#2563eb", height = 40, width = 120, fill = true }: { data: number[]; color?: string; height?: number; width?: number; fill?: boolean }) {
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * width, height - ((d - min) / range) * (height - 6) - 3] as const);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${width},${height} L0,${height} Z`;
  const gid = "sg-" + color.replace("#", "");
  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.35" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {fill && <path d={area} fill={`url(#${gid})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.6" fill={color} />
    </svg>
  );
}

/* ------------------------------- Gauge ----------------------------------- */
export function Gauge({ value, size = 120, stroke = 9, color = "#2563eb", label, sub }: { value: number; size?: number; stroke?: number; color?: string; label?: string; sub?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const [dash, setDash] = useState(0);
  useEffect(() => { const t = setTimeout(() => setDash((value / 100) * c), 200); return () => clearTimeout(t); }, [value, c]);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - dash} style={{ transition: "stroke-dashoffset 1.2s ease-out", filter: `drop-shadow(0 0 6px ${color}66)` }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">{Math.round(value)}<span className="text-sm text-slate-400">%</span></span>
        {label && <span className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-400">{label}</span>}
        {sub && <span className="text-[10px] text-slate-500">{sub}</span>}
      </div>
    </div>
  );
}
