// ---------- Simulated team presence & activity ----------
// Makes the demo feel alive with "other operators" performing actions.

import type { Severity } from "./types";

export interface TeamActivity {
  id: string;
  timestamp: number;
  analyst: string;
  avatarColor: string;
  action: string;
  target?: string;
  severity?: Severity;
}

const analysts = [
  { name: "Ava Chen", color: "#2563eb" },
  { name: "Liam Patel", color: "#10b981" },
  { name: "Maya Novak", color: "#8b5cf6" },
  { name: "Omar Khan", color: "#f59e0b" },
  { name: "Lena Reyes", color: "#ef4444" },
  { name: "Kai Müller", color: "#06b6d4" },
];

const actions = [
  { verb: "triaged", targets: ["alert", "incident", "recommendation"] },
  { verb: "investigated", targets: ["endpoint WS-FIN-0421", "suspicious login", "anomalous traffic"] },
  { verb: "assigned to", targets: ["Blue Team Alpha", "Incident Response", "SOC Tier-2"] },
  { verb: "resolved", targets: ["incident #ALT-2041", "incident #ALT-2089", "false positive"] },
  { verb: "escalated", targets: ["critical alert", "ransomware indicator", "equipment fault"] },
  { verb: "approved patch for", targets: ["CVE-2024-21338", "firmware v2.4.1", "hotfix KB5029244"] },
  { verb: "reviewed logs on", targets: ["Firewall-EDGE-1", "Vault-DB-Cluster", "Auth-Gateway"] },
  { verb: "closed ticket", targets: ["#SOC-8847", "#SOC-8852", "#SOC-8861"] },
];

let counter = 0;

export function makeTeamActivity(): TeamActivity {
  const a = analysts[Math.floor(Math.random() * analysts.length)];
  const act = actions[Math.floor(Math.random() * actions.length)];
  const target = act.targets[Math.floor(Math.random() * act.targets.length)];
  counter += 1;
  return {
    id: "ta-" + counter,
    timestamp: Date.now(),
    analyst: a.name,
    avatarColor: a.color,
    action: act.verb,
    target,
  };
}

// Seed initial team presence
export const teamRoster = analysts.map((a) => ({
  name: a.name, color: a.color, status: "online" as const, lastSeen: Date.now() - Math.floor(Math.random() * 300000),
}));
