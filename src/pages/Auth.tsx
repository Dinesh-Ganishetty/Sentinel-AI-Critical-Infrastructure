import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Mail, Lock, User, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../lib/types";
import { Button, Input, Select } from "../components/ui";

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-[#0e1526] lg:block">
        <div className="aurora" />
        <div className="grid-bg absolute inset-0 opacity-50" />
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-600/30"><Shield className="h-6 w-6 text-white" /></div>
            <span className="text-xl font-bold text-white">Sentinel<span className="text-blue-400">AI</span></span>
          </Link>
          <div>
            <h2 className="text-3xl font-bold leading-tight text-white">Autonomous AI for<br />Critical Infrastructure</h2>
            <p className="mt-4 max-w-md text-slate-400">Monitor, detect, predict and respond across hospitals, airports, factories, banks, power plants and data centers — in real time.</p>
            <div className="mt-8 space-y-3">
              {["Real-time threat detection", "Predictive failure analytics", "AI-driven recommendations", "Role-based SOC access"].map((f) => (
                <div key={f} className="flex items-center gap-2 text-sm text-slate-300"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> {f}</div>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-600">SOC 2 Type II · ISO 27001 · FedRAMP-ready</p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700"><Shield className="h-5 w-5 text-white" /></div>
              <span className="text-lg font-bold text-white">Sentinel<span className="text-blue-400">AI</span></span>
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("operator@sentinel.ai");
  const [password, setPassword] = useState("demo1234");
  const [role, setRole] = useState<Role>("Operator");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await login(email, password, role);
    setLoading(false);
    nav("/app");
  }

  return (
    <AuthShell title="Sign in to your console" subtitle="Access the Sentinel AI SOC dashboard.">
      <form onSubmit={submit} className="space-y-4">
        <div className="relative"><Mail className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-500" /><Input label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" required /></div>
        <div className="relative"><Lock className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-500" /><Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9" required /></div>
        <Select label="Sign in as (role)" value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option>Admin</option><option>Operator</option><option>Viewer</option>
        </Select>
        <div className="flex items-center justify-between text-xs">
          <label className="flex items-center gap-2 text-slate-400"><input type="checkbox" className="accent-blue-600" defaultChecked /> Remember me</label>
          <Link to="/forgot" className="text-blue-400 hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "Authenticating…" : <>Sign in <ArrowRight className="h-4 w-4" /></>}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">No account? <Link to="/register" className="font-medium text-blue-400 hover:underline">Create one</Link></p>
      <p className="mt-4 rounded-lg border border-slate-700 bg-[#0e1526] p-3 text-center text-xs text-slate-500">Demo — any credentials work. Choose a role to explore RBAC.</p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("Operator");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await register(name || email.split("@")[0], email, password, role);
    setLoading(false);
    nav("/app");
  }

  return (
    <AuthShell title="Create your account" subtitle="Deploy Sentinel AI across your infrastructure.">
      <form onSubmit={submit} className="space-y-4">
        <div className="relative"><User className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-500" /><Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} className="pl-9" placeholder="Jane Analyst" required /></div>
        <div className="relative"><Mail className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-500" /><Input label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" placeholder="you@org.gov" required /></div>
        <div className="relative"><Lock className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-500" /><Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9" placeholder="••••••••" required /></div>
        <Select label="Role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option>Admin</option><option>Operator</option><option>Viewer</option>
        </Select>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading ? "Creating account…" : <>Create account <ArrowRight className="h-4 w-4" /></>}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">Already registered? <Link to="/login" className="font-medium text-blue-400 hover:underline">Sign in</Link></p>
    </AuthShell>
  );
}

export function ForgotPage() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  return (
    <AuthShell title="Reset your password" subtitle="We'll send a secure recovery link to your inbox.">
      {sent ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
          <p className="mt-3 text-sm text-slate-200">Recovery link sent to <span className="font-semibold text-white">{email}</span>.</p>
          <Link to="/login" className="mt-4 inline-block text-sm font-medium text-blue-400 hover:underline">Back to sign in</Link>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
          <div className="relative"><Mail className="pointer-events-none absolute left-3 top-[34px] h-4 w-4 text-slate-500" /><Input label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" placeholder="you@org.gov" required /></div>
          <Button type="submit" size="lg" className="w-full">Send recovery link</Button>
          <p className="text-center text-sm text-slate-400"><Link to="/login" className="font-medium text-blue-400 hover:underline">Back to sign in</Link></p>
        </form>
      )}
    </AuthShell>
  );
}
