import { useState, useRef } from "react";
import { User, Bell, Sliders, KeyRound, Users, Copy, Plus, Camera, ShieldCheck, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../lib/store";
import { useToast } from "../components/Toast";
import { PageHeader } from "../components/PageHeader";
import { Card, CardHeader, Button, Input, Toggle } from "../components/ui";
import { LineChart } from "../components/charts";
import { cn } from "../utils/cn";

const tabs = [
  { key: "profile", label: "Profile", icon: User },
  { key: "security", label: "Security", icon: Lock },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "ai", label: "AI Sensitivity", icon: Sliders },
  { key: "api", label: "API Keys", icon: KeyRound },
  { key: "users", label: "Users", icon: Users },
];

export function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const store = useStore();
  const [tab, setTab] = useState("profile");
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [dark, setDark] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [twoFA, setTwoFA] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [sensitivity, setSensitivity] = useState(72);
  const [avatar, setAvatar] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const apiUsage = Array.from({ length: 30 }, (_, i) => Math.round(200 + Math.sin(i / 3) * 80 + Math.random() * 60));

  function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setAvatar(r.result as string);
    r.readAsDataURL(f);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage your profile, security, alerts, AI behavior, API keys and team." />

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Tabs */}
        <Card className="h-fit p-2 lg:col-span-1">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition", tab === t.key ? "bg-blue-600/15 text-blue-300" : "text-slate-400 hover:bg-white/5 hover:text-white")}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </Card>

        <div className="space-y-4 lg:col-span-3">
          {tab === "profile" && (
            <Card>
              <CardHeader title="Profile" subtitle="Your account information" />
              <div className="space-y-4 p-5">
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-2xl font-bold text-white ring-4 ring-[#0e1526]">
                      {avatar ? <img src={avatar} alt="avatar" className="h-full w-full object-cover" /> : name.slice(0, 2).toUpperCase()}
                    </div>
                    <button onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-[#172033] bg-blue-600 text-white hover:bg-blue-500"><Camera className="h-3.5 w-3.5" /></button>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
                  </div>
                  <div><p className="font-semibold text-white">{name}</p><span className="mt-1 inline-block rounded bg-blue-600/20 px-2 py-0.5 text-xs font-semibold text-blue-300">{user?.role}</span><p className="mt-1 text-xs text-slate-400">{user?.team}</p></div>
                </div>
                <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
                <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="flex items-center justify-between rounded-lg bg-[#0e1526] p-4"><div><p className="text-sm font-medium text-white">Dark Mode</p><p className="text-xs text-slate-400">SOC-optimized dark theme</p></div><Toggle checked={dark} onChange={setDark} /></div>
                {/* theme preview */}
                <div className="grid grid-cols-2 gap-3">
                  {[{ k: "dark" as const, l: "Dark" }, { k: "light" as const, l: "Light" }].map((t) => (
                    <div key={t.k} className={cn("cursor-pointer rounded-lg border p-2 transition", (t.k === "dark") === dark ? "border-blue-500 ring-2 ring-blue-500/30" : "border-slate-700 hover:border-slate-600")} onClick={() => setDark(t.k === "dark")}>
                      <div className={cn("h-16 rounded-md p-2", t.k === "dark" ? "bg-[#0b1120]" : "bg-white")}>
                        <div className={cn("h-2 w-1/2 rounded", t.k === "dark" ? "bg-slate-700" : "bg-slate-200")} />
                        <div className={cn("mt-2 h-1.5 w-3/4 rounded", t.k === "dark" ? "bg-slate-700" : "bg-slate-200")} />
                        <div className={cn("mt-1.5 h-1.5 w-2/3 rounded", t.k === "dark" ? "bg-slate-700" : "bg-slate-200")} />
                      </div>
                      <p className="mt-2 text-center text-xs font-medium text-slate-300">{t.l}</p>
                    </div>
                  ))}
                </div>
                <Button onClick={() => { updateUser({ name, email }); toast("Profile saved", "success"); }}>Save changes</Button>
              </div>
            </Card>
          )}

          {tab === "security" && (
            <Card>
              <CardHeader title="Security" subtitle="Protect your account with advanced authentication" />
              <div className="space-y-3 p-5">
                {[
                  { l: "Two-Factor Authentication", d: "Require a code from your authenticator app", v: twoFA, s: setTwoFA, icon: ShieldCheck, tint: "text-emerald-400" },
                  { l: "Biometric Login", d: "Use fingerprint or Face ID when available", v: biometric, s: setBiometric, icon: User, tint: "text-blue-400" },
                ].map((r) => (
                  <div key={r.l} className="flex items-center justify-between rounded-lg bg-[#0e1526] p-4">
                    <div className="flex items-center gap-3"><r.icon className={cn("h-5 w-5", r.tint)} /><div><p className="text-sm font-medium text-white">{r.l}</p><p className="text-xs text-slate-400">{r.d}</p></div></div>
                    <Toggle checked={r.v} onChange={r.s} />
                  </div>
                ))}
                <div className="rounded-lg bg-[#0e1526] p-4">
                  <p className="text-sm font-medium text-white">Change password</p>
                  <p className="mt-1 text-xs text-slate-400">Last changed 42 days ago · strong</p>
                  <Button size="sm" variant="outline" className="mt-3" onClick={() => toast("Password reset email sent", "info")}>Change password</Button>
                </div>
                <div className="rounded-lg bg-[#0e1526] p-4">
                  <p className="text-sm font-medium text-white">Active sessions</p>
                  <div className="mt-2 space-y-2 text-xs">
                    {["Chrome · macOS · Current", "Sentinel Mobile · iOS · 2h ago", "API client · Linux · 1d ago"].map((s, i) => (
                      <div key={i} className="flex items-center justify-between rounded border border-slate-700 bg-[#172033] px-3 py-2 text-slate-300"><span>{s}</span>{i === 0 && <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">current</span>}</div>
                    ))}
                  </div>
                </div>
                <Button onClick={() => toast("Security settings saved", "success")}>Save</Button>
              </div>
            </Card>
          )}

          {tab === "notifications" && (
            <Card>
              <CardHeader title="Notification Preferences" />
              <div className="space-y-3 p-5">
                {[
                  { l: "Email Alerts", d: "Receive critical alerts by email", v: emailAlerts, s: setEmailAlerts },
                  { l: "SMS Alerts", d: "Receive critical alerts by SMS", v: smsAlerts, s: setSmsAlerts },
                  { l: "Push Notifications", d: "In-app and mobile push", v: pushAlerts, s: setPushAlerts },
                ].map((r) => (
                  <div key={r.l} className="flex items-center justify-between rounded-lg bg-[#0e1526] p-4"><div><p className="text-sm font-medium text-white">{r.l}</p><p className="text-xs text-slate-400">{r.d}</p></div><Toggle checked={r.v} onChange={r.s} /></div>
                ))}
                <Button onClick={() => toast("Preferences saved", "success")}>Save preferences</Button>
              </div>
            </Card>
          )}

          {tab === "ai" && (
            <Card>
              <CardHeader title="AI Sensitivity" subtitle="Tune anomaly detection thresholds" />
              <div className="space-y-5 p-5">
                <div>
                  <div className="mb-2 flex items-center justify-between"><span className="text-sm text-slate-300">Detection sensitivity</span><span className="font-bold text-blue-400">{sensitivity}%</span></div>
                  <input type="range" min={0} max={100} value={sensitivity} onChange={(e) => setSensitivity(+e.target.value)} className="w-full accent-blue-600" />
                  <div className="mt-1 flex justify-between text-xs text-slate-500"><span>Fewer alerts</span><span>Balanced</span><span>More alerts</span></div>
                </div>
                <div className="rounded-lg border border-slate-700 bg-[#0e1526] p-4 text-sm text-slate-400">
                  At <span className="font-semibold text-white">{sensitivity}%</span>, Sentinel AI flags {sensitivity > 75 ? "even subtle" : sensitivity > 40 ? "moderate" : "only high-confidence"} anomalies. Estimated {Math.round(sensitivity * 1.4)} alerts/hour.
                </div>
                <Button onClick={() => toast("AI settings applied", "success")}>Apply</Button>
              </div>
            </Card>
          )}

          {tab === "api" && (
            <>
              <Card>
                <CardHeader title="API Usage (30d)" subtitle="Daily request volume" />
                <div className="h-52 p-4"><LineChart labels={apiUsage.map((_, i) => `${i + 1}`)} data={apiUsage} color="#2563eb" /></div>
              </Card>
              <Card>
                <CardHeader title="API Keys" subtitle="Programmatic access to the Sentinel API" action={<Button size="sm"><Plus className="h-3.5 w-3.5" /> New Key</Button>} />
                <div className="divide-y divide-slate-700/50">
                  {[
                    { name: "Production", key: "sk_live_" + "a1b2c3d4e5f6g7h8", created: "2025-11-02", usage: "12,480 calls/day" },
                    { name: "Staging", key: "sk_test_" + "z9y8x7w6v5u4t3s2", created: "2025-12-14", usage: "840 calls/day" },
                  ].map((k) => (
                    <div key={k.name} className="flex items-center justify-between px-5 py-4">
                      <div><p className="text-sm font-medium text-white">{k.name}</p><p className="mt-1 font-mono text-xs text-slate-400">{k.key.slice(0, 12)}••••••••</p><p className="mt-0.5 text-xs text-slate-600">Created {k.created} · {k.usage}</p></div>
                      <Button size="sm" variant="outline" onClick={() => { navigator.clipboard?.writeText(k.key); toast("Key copied", "info"); }}><Copy className="h-3.5 w-3.5" /> Copy</Button>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}

          {tab === "users" && (
            <Card>
              <CardHeader title="Team Members" subtitle={`${store.users.length} users`} action={user?.role === "Admin" && <Button size="sm" onClick={() => toast("Invitation sent", "success")}><Plus className="h-3.5 w-3.5" /> Invite</Button>} />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-slate-700 bg-[#0e1526] text-xs uppercase text-slate-400"><tr><th className="px-5 py-3">User</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Team</th><th className="px-5 py-3">Last active</th></tr></thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {store.users.map((u) => (
                      <tr key={u.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-3"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full text-xs font-bold text-white" style={{ background: u.avatarColor }}>{u.name.slice(0, 2).toUpperCase()}</span><div><p className="font-medium text-slate-200">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></div></div></td>
                        <td className="px-5 py-3"><span className={cn("rounded-md px-2 py-0.5 text-xs font-semibold", u.role === "Admin" ? "bg-red-500/15 text-red-300" : u.role === "Operator" ? "bg-blue-500/15 text-blue-300" : "bg-slate-500/15 text-slate-300")}>{u.role}</span></td>
                        <td className="px-5 py-3 text-slate-400">{u.team}</td>
                        <td className="px-5 py-3 text-slate-400">{u.lastActive}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
