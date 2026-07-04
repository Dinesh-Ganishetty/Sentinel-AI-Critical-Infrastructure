import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Shield, Radar, Brain, Bell, Activity, LineChart, ArrowRight,
  Hospital, Plane, Factory, Landmark, Zap, Droplet, Server, Quote,
} from "lucide-react";
import { Reveal, CountUp } from "../components/ui";

const features = [
  { icon: Radar, title: "Real-time Anomaly Detection", desc: "Continuously scans millions of signals and flags anomalies the moment they emerge — 45ms median detection.", tint: "text-blue-400 bg-blue-500/10 ring-blue-500/30" },
  { icon: Brain, title: "Predictive Failure Analytics", desc: "Digital-twin models forecast equipment failure days ahead so you act before downtime hits.", tint: "text-amber-400 bg-amber-500/10 ring-amber-500/30" },
  { icon: Activity, title: "Autonomous Alert Triage", desc: "Collapses thousands of daily alerts into a handful of real incidents — ending analyst fatigue.", tint: "text-emerald-400 bg-emerald-500/10 ring-emerald-500/30" },
  { icon: Brain, title: "AI Recommendation Engine", desc: "Every alert ships with root cause, risk, and a ranked set of next-best actions.", tint: "text-violet-400 bg-violet-500/10 ring-violet-500/30" },
  { icon: Bell, title: "Prioritized Notifications", desc: "Critical-first routing to the right team over the right channel, instantly.", tint: "text-red-400 bg-red-500/10 ring-red-500/30" },
  { icon: LineChart, title: "Unified SOC/NOC Console", desc: "Cyber, equipment, power and network — one pane of glass, zero blind spots.", tint: "text-cyan-400 bg-cyan-500/10 ring-cyan-500/30" },
];

const steps = [
  { n: "01", t: "Ingest", d: "Unify telemetry from sensors, SCADA, logs and network taps." },
  { n: "02", t: "Detect & Predict", d: "AI learns normal behavior, flags anomalies and forecasts failures." },
  { n: "03", t: "Triage", d: "Correlate noise into scored, prioritized incidents automatically." },
  { n: "04", t: "Recommend & Act", d: "Deliver instant alerts with clear remediation — or auto-remediate." },
];

const infra = [
  { icon: Hospital, name: "Hospitals" }, { icon: Plane, name: "Airports" },
  { icon: Factory, name: "Factories" }, { icon: Landmark, name: "Banks" },
  { icon: Zap, name: "Power Plants" }, { icon: Droplet, name: "Water Supply" },
  { icon: Server, name: "Data Centers" },
];

const testimonials = [
  { name: "Cmdr. A. Reyes", role: "National SOC Director", quote: "Sentinel AI cut our mean-time-to-detect by 82%. It investigates the alerts our analysts never could." },
  { name: "Dr. L. Novak", role: "Hospital CISO", quote: "It predicted an MRI cooling failure six days out. That foresight kept life-critical systems online." },
  { name: "M. Haddad", role: "Airport Ops Chief", quote: "One console for cyber and equipment. Our teams finally act on what actually matters." },
];

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-800/60 bg-[#0b1120]/80 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-600/30">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white">Sentinel<span className="text-blue-400">AI</span></span>
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          <a href="#features" className="text-sm text-slate-300 hover:text-blue-400">Features</a>
          <a href="#how" className="text-sm text-slate-300 hover:text-blue-400">How it Works</a>
          <a href="#infra" className="text-sm text-slate-300 hover:text-blue-400">Infrastructure</a>
          <a href="#testimonials" className="text-sm text-slate-300 hover:text-blue-400">Customers</a>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white">Sign in</Link>
          <Link to="/register" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500">Get Started</Link>
        </div>
      </nav>
    </header>
  );
}

function Radar3D() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      {[0, 8, 24, 42, 60].map((inset) => (
        <div key={inset} className="absolute rounded-full border border-blue-500/20" style={{ inset: `${inset}%` }} />
      ))}
      <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-blue-500/10" />
      <div className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-blue-500/10" />
      <div className="animate-sweep absolute inset-0 rounded-full" style={{ background: "conic-gradient(from 0deg, rgba(37,99,235,0.4), rgba(37,99,235,0) 60deg)", maskImage: "radial-gradient(circle, black 62%, transparent 63%)", WebkitMaskImage: "radial-gradient(circle, black 62%, transparent 63%)" }} />
      {[{ top: "22%", left: "62%", c: "bg-red-500" }, { top: "58%", left: "34%", c: "bg-amber-400" }, { top: "40%", left: "72%", c: "bg-blue-400" }, { top: "70%", left: "60%", c: "bg-emerald-400" }].map((b, i) => (
        <span key={i} className="absolute" style={{ top: b.top, left: b.left }}>
          <span className={`relative block h-2.5 w-2.5 rounded-full ${b.c}`}><span className={`pulse-ring absolute inset-0 rounded-full ${b.c.replace("bg", "text")}`} style={{ animationDelay: `${i * 0.5}s` }} /></span>
        </span>
      ))}
      <div className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0e1526] shadow-lg shadow-blue-600/30 ring-1 ring-blue-500/40">
        <Shield className="h-8 w-8 text-blue-400" />
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen bg-[#0b1120]">
      <Nav />

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20">
        <div className="aurora" />
        <div className="grid-bg absolute inset-0 opacity-60" />
        {/* floating particles */}
        {Array.from({ length: 18 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-blue-400/50"
            style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 100}%` }}
            animate={{ y: [0, -24, 0], opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: 4 + (i % 5), repeat: Infinity, delay: i * 0.25 }}
          />
        ))}
        <div className="absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-300">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
              Autonomous · Real-Time · Always On
            </div>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Sentinel AI
              <span className="mt-2 block bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-3xl text-transparent text-glow sm:text-4xl">
                Autonomous AI for Critical Infrastructure
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
              Hospitals, airports, factories, banks and data centers generate thousands of alerts a day — humans can't
              investigate them all. Sentinel AI monitors everything, detects threats in real time, predicts failures,
              and delivers intelligent recommendations for rapid response.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/register" className="group inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-600/30 transition hover:bg-blue-500">
                Start Monitoring <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <Link to="/app" className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/5">
                View Dashboard
              </Link>
            </div>
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-slate-800 pt-6">
              {[{ v: 2.4, s: "M", l: "Alerts triaged / day", d: 1 }, { v: 98.9, s: "%", l: "Threats auto-detected", d: 1 }, { v: 45, s: "ms", l: "Detect latency", d: 0 }].map((k) => (
                <div key={k.l}><p className="text-2xl font-bold text-white sm:text-3xl"><CountUp end={k.v} suffix={k.s} decimals={k.d} /></p><p className="mt-1 text-xs text-slate-500">{k.l}</p></div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="float-slow">
            <div className="glass rounded-3xl p-8">
              <Radar3D />
              <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" /> Threat</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Predicted fault</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Nominal</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust ticker */}
      <section className="border-y border-slate-800 bg-[#0e1526] py-4 overflow-hidden">
        <div className="flex w-max animate-ticker gap-12 whitespace-nowrap">
          {[...Array(2)].flatMap((_, k) => [
            "🏥 340+ Hospitals", "✈️ 78 Airports", "🏭 1,200 Factories", "🏦 210 Banks",
            "⚡ 96 Power Plants", "💧 140 Water Facilities", "🗄️ 520 Data Centers", "🛰️ 12M signals/sec",
          ].map((t, i) => <span key={`${k}-${i}`} className="text-sm font-medium text-slate-400">{t}</span>))}
        </div>
      </section>

      {/* Stats band */}
      <section className="py-16">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-5 md:grid-cols-4">
          {[
            { v: 2.4, s: "M", l: "Alerts triaged / day", d: 1 },
            { v: 82, s: "%", l: "Faster mean-time-to-detect", d: 0 },
            { v: 99.99, s: "%", l: "Platform uptime", d: 2 },
            { v: 6.5, s: "d", l: "Avg. failure lead time", d: 1 },
          ].map((k, i) => (
            <Reveal key={k.l} delay={i * 80} className="text-center">
              <p className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-4xl font-extrabold text-transparent"><CountUp end={k.v} suffix={k.s} decimals={k.d} /></p>
              <p className="mt-2 text-sm text-slate-400">{k.l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">Capabilities</p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Everything an operations team needs — automated</h2>
          </Reveal>
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 80}>
                <div className="glass h-full rounded-2xl p-6 transition hover:-translate-y-1 hover:border-slate-600">
                  <div className={`grid h-12 w-12 place-items-center rounded-xl ring-1 ${f.tint}`}><f.icon className="h-6 w-6" /></div>
                  <h3 className="mt-5 text-lg font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">How Sentinel AI Works</p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">From a flood of alerts to decisive action</h2>
          </Reveal>
          <div className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="pointer-events-none absolute top-9 left-0 right-0 hidden h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent lg:block" />
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 100}>
                <div className="glass relative h-full rounded-2xl p-6">
                  <span className="text-3xl font-black text-white/10">{s.n}</span>
                  <h3 className="mt-3 text-lg font-semibold text-white">{s.t}</h3>
                  <p className="mt-2 text-sm text-slate-400">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure types */}
      <section id="infra" className="py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">Who We Protect</p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Built for the systems the world depends on</h2>
          </Reveal>
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
            {infra.map((it, i) => (
              <Reveal key={it.name} delay={i * 60}>
                <div className="glass group flex flex-col items-center gap-3 rounded-2xl p-6 text-center transition hover:border-blue-500/40">
                  <div className="grid h-14 w-14 place-items-center rounded-xl bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/30 transition group-hover:scale-110"><it.icon className="h-7 w-7" /></div>
                  <span className="text-sm font-medium text-slate-200">{it.name}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Live dashboard preview */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="glass overflow-hidden rounded-3xl border border-slate-700 p-2">
            <div className="rounded-2xl bg-[#0e1526] p-6">
              <div className="mb-5 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-500" /><span className="h-3 w-3 rounded-full bg-amber-400" /><span className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-3 text-xs text-slate-500">Sentinel AI — Live SOC Console</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                {[{ l: "Infrastructure", v: "10", c: "text-blue-400" }, { l: "Active Alerts", v: "142", c: "text-amber-400" }, { l: "Critical", v: "9", c: "text-red-400" }, { l: "AI Threat Score", v: "37", c: "text-emerald-400" }].map((k) => (
                  <div key={k.l} className="rounded-xl border border-slate-700 bg-[#172033] p-4">
                    <p className="text-xs text-slate-400">{k.l}</p>
                    <p className={`mt-1 text-2xl font-bold ${k.c}`}>{k.v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500">Explore the live dashboard <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">Trusted by Operators</p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Defense-grade confidence</h2>
          </Reveal>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 90}>
                <div className="glass h-full rounded-2xl p-6">
                  <Quote className="h-7 w-7 text-blue-500/50" />
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">"{t.quote}"</p>
                  <div className="mt-5 border-t border-slate-700 pt-4">
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#0e1526]">
        <div className="mx-auto max-w-7xl px-5 py-12">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700"><Shield className="h-5 w-5 text-white" /></div>
              <div>
                <p className="text-lg font-bold text-white">Sentinel<span className="text-blue-400">AI</span></p>
                <p className="text-xs text-slate-500">Autonomous AI for Critical Infrastructure</p>
              </div>
            </div>
            <div className="flex gap-6 text-sm text-slate-400">
              <Link to="/login" className="hover:text-blue-400">Sign in</Link>
              <Link to="/register" className="hover:text-blue-400">Register</Link>
              <a href="#features" className="hover:text-blue-400">Features</a>
            </div>
          </div>
          <div className="mt-8 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
            © 2026 Sentinel AI · SOC 2 Type II · ISO 27001 · Deploys on-prem, cloud or air-gapped
          </div>
        </div>
      </footer>
    </div>
  );
}
