import { useState } from "react";
import { Check, CheckCheck, Bell, Trash2 } from "lucide-react";
import { useStore, actions } from "../lib/store";
import { useToast } from "../components/Toast";
import type { Severity } from "../lib/types";
import { PageHeader } from "../components/PageHeader";
import { Card, SeverityBadge, Button } from "../components/ui";
import { cn } from "../utils/cn";

const tabs: (Severity | "all" | "unread")[] = ["all", "unread", "Critical", "High", "Medium", "Low"];

export function NotificationsPage() {
  const store = useStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");

  const list = store.notifications.filter((n) =>
    tab === "all" ? true : tab === "unread" ? !n.read : n.severity === tab
  );
  const unread = store.notifications.filter((n) => !n.read).length;
  const bySev = { Critical: 0, High: 0, Medium: 0, Low: 0 } as Record<Severity, number>;
  store.notifications.forEach((n) => bySev[n.severity]++);

  // Group by severity for the "all" view
  const grouped = tab === "all" ? {
    Critical: store.notifications.filter((n) => n.severity === "Critical"),
    High: store.notifications.filter((n) => n.severity === "High"),
    Medium: store.notifications.filter((n) => n.severity === "Medium"),
    Low: store.notifications.filter((n) => n.severity === "Low"),
  } : null;

  const handleMarkAll = () => { actions.markAllRead(); toast("All notifications marked as read", "success"); };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={`${unread} unread of ${store.notifications.length} total`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm"><Trash2 className="h-3.5 w-3.5" /> Clear all</Button>
            <Button variant="subtle" size="sm" onClick={handleMarkAll}><CheckCheck className="h-3.5 w-3.5" /> Mark all read</Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(["Critical", "High", "Medium", "Low"] as Severity[]).map((s) => (
          <Card key={s} className="p-4 transition hover:-translate-y-0.5 hover:border-slate-600">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-slate-400">{s}</p><p className="mt-1 text-2xl font-bold text-white">{bySev[s]}</p></div>
              <SeverityBadge severity={s} />
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("rounded-lg px-3 py-2 text-xs font-medium capitalize transition", tab === t ? "bg-blue-600 text-white" : "bg-[#172033] text-slate-400 hover:text-white")}>{t}{t === "unread" && unread > 0 && ` (${unread})`}</button>
        ))}
      </div>

      {grouped ? (
        <div className="space-y-6">
          {(Object.entries(grouped) as [Severity, typeof store.notifications][]).map(([sev, items]) => (
            items.length > 0 && (
              <div key={sev}>
                <div className="mb-2 flex items-center gap-2"><SeverityBadge severity={sev} /><span className="text-xs text-slate-500">{items.length} notification{items.length > 1 ? "s" : ""}</span></div>
                <Card className="divide-y divide-slate-700/50">
                  {items.map((n) => <NotifRow key={n.id} n={n} />)}
                </Card>
              </div>
            )
          ))}
        </div>
      ) : (
        <Card className="divide-y divide-slate-700/50">
          {list.map((n) => <NotifRow key={n.id} n={n} />)}
          {list.length === 0 && <div className="px-5 py-16 text-center text-slate-500"><Bell className="mx-auto mb-2 h-8 w-8 opacity-40" />No notifications here.</div>}
        </Card>
      )}
    </div>
  );
}

function NotifRow({ n }: { n: ReturnType<typeof useStore>["notifications"][number] }) {
  const { toast } = useToast();
  return (
    <div className={cn("flex items-start gap-3 px-5 py-4 transition hover:bg-white/[0.02]", !n.read && "bg-blue-500/5")}>
      <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", n.read ? "bg-slate-600" : "bg-blue-400 animate-blink")} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><SeverityBadge severity={n.severity} /><p className="text-sm font-medium text-white">{n.title}</p></div>
        <p className="mt-1 text-sm text-slate-400">{n.message}</p>
        <p className="mt-1 text-xs text-slate-600">{n.time}</p>
      </div>
      {!n.read && <button onClick={() => { actions.markNotificationRead(n.id); toast("Marked as read"); }} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-blue-400"><Check className="h-4 w-4" /></button>}
    </div>
  );
}
