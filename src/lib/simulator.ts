// ---------- Sentinel AI simulator: seed data + AI engine ----------
// This module replaces a real backend. It generates realistic mock
// infrastructure, alerts, recommendations, users, notifications and
// reports, and exposes AI-simulation helpers (anomaly generation,
// severity scoring, confidence, prioritization, recommendations).

import type {
  Infrastructure, InfraType, ThreatAlert, Recommendation, User,
  Notification, Report, Severity, HealthStatus,
} from "./types";

/* ------------------------------- utilities ------------------------------- */
export const rnd = (min: number, max: number) => Math.random() * (max - min) + min;
export const rndInt = (min: number, max: number) => Math.floor(rnd(min, max + 1));
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
let _id = 1;
export const uid = (p = "id") => `${p}-${(_id++).toString().padStart(4, "0")}`;

export function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
export function timeAgo(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/* ------------------------------- catalogs -------------------------------- */
const infraTypes: InfraType[] = [
  "Hospital", "Airport", "Factory", "Bank", "Power Plant", "Water Supply", "Data Center",
];

const infraNames: Record<InfraType, string[]> = {
  Hospital: ["St. Mary Medical Center", "Northgate General Hospital", "Riverside Health Complex"],
  Airport: ["Metro International Airport", "Coastal Regional Airfield", "Highland Air Hub"],
  Factory: ["Apex Manufacturing Plant", "Ironworks Assembly Line", "Precision Robotics Facility"],
  Bank: ["Sterling National Bank DC", "Meridian Financial Vault", "First Union Data Core"],
  "Power Plant": ["Delta Nuclear Station", "Horizon Solar Array", "Cascade Hydro Plant"],
  "Water Supply": ["Central Water Treatment", "Blue Ridge Reservoir Control", "Aqua Purification Grid"],
  "Data Center": ["Nexus DC-East", "Quantum Cloud Campus", "Titan Colocation Hub"],
};

const cities = [
  "New York, US", "London, UK", "Singapore, SG", "Frankfurt, DE", "Tokyo, JP",
  "Sydney, AU", "Toronto, CA", "Dubai, AE", "Mumbai, IN", "São Paulo, BR",
];

const teams = ["Blue Team Alpha", "Incident Response", "OT Security", "SOC Tier-2", "Field Ops", "Cyber Defense"];

const threatCatalog: { type: string; category: ThreatAlert["category"] }[] = [
  { type: "Ransomware beacon detected", category: "Cyber" },
  { type: "Unauthorized access attempt", category: "Cyber" },
  { type: "DDoS traffic surge", category: "Cyber" },
  { type: "Impossible-travel login", category: "Cyber" },
  { type: "Malware lateral movement", category: "Cyber" },
  { type: "Bearing vibration anomaly", category: "Equipment" },
  { type: "Coolant flow degradation", category: "Equipment" },
  { type: "Generator fuel injector wear", category: "Equipment" },
  { type: "Transformer overheating", category: "Equipment" },
  { type: "Pump seal pressure drop", category: "Equipment" },
  { type: "Voltage instability", category: "Operational" },
  { type: "Network latency spike", category: "Operational" },
  { type: "Capacity threshold breach", category: "Operational" },
  { type: "Sensor calibration drift", category: "Environmental" },
  { type: "Ambient temperature rise", category: "Environmental" },
  { type: "Humidity out of range", category: "Environmental" },
];

const rootCauses = [
  "Aging hardware exceeding rated duty cycle",
  "Firmware vulnerability (CVE-class) exploited",
  "Compromised credentials from phishing vector",
  "Thermal load beyond cooling capacity",
  "Misconfigured firewall egress rule",
  "Predictive wear on rotating equipment",
  "Undersized power redundancy path",
  "Unpatched OT protocol stack",
];

const actionsPool = [
  "Isolate affected segment and block egress IP range",
  "Rotate credentials and enforce step-up MFA",
  "Schedule preventive maintenance within 72h",
  "Engage backup power/cooling path immediately",
  "Throttle non-critical workloads to reduce load",
  "Dispatch field crew for on-site inspection",
  "Snapshot audit trail and notify compliance",
  "Apply firmware patch in next maintenance window",
  "Reroute network traffic through redundant link",
  "Reduce equipment load to 70% until serviced",
];

/* --------------------------- AI simulation core -------------------------- */
// Score severity from an anomaly magnitude (0-1) with realistic weighting.
export function scoreSeverity(magnitude: number): Severity {
  if (magnitude > 0.85) return "Critical";
  if (magnitude > 0.6) return "High";
  if (magnitude > 0.35) return "Medium";
  return "Low";
}
// AI confidence: higher for clearer anomalies, with a little noise.
export function aiConfidence(magnitude: number): number {
  return Math.round(clamp(60 + magnitude * 38 + rnd(-4, 4), 55, 99));
}
// Priority combines severity weight + confidence.
export function priorityScore(sev: Severity, confidence: number): number {
  const w: Record<Severity, number> = { Critical: 40, High: 30, Medium: 18, Low: 8 };
  return clamp(Math.round(w[sev] + confidence * 0.6), 1, 100);
}
export function statusFromHealth(h: number): HealthStatus {
  if (h >= 80) return "Healthy";
  if (h >= 55) return "Warning";
  return "Critical";
}

/* ----------------------------- generators -------------------------------- */
export function makeInfrastructure(type?: InfraType): Infrastructure {
  const t = type ?? pick(infraTypes);
  const health = rndInt(48, 99);
  const total = rndInt(120, 900);
  return {
    id: uid("inf"),
    name: pick(infraNames[t]),
    type: t,
    location: pick(cities),
    status: statusFromHealth(health),
    healthScore: health,
    temperature: +rnd(18, 74).toFixed(1),
    cpu: rndInt(20, 96),
    power: rndInt(35, 98),
    network: rndInt(120, 9800),
    aiConfidence: rndInt(70, 99),
    devicesOnline: total - rndInt(0, 40),
    devicesTotal: total,
    lastUpdated: nowTime(),
    history: Array.from({ length: 20 }, () => clamp(health + rndInt(-12, 12))),
  };
}

export function makeAlert(infra: Infrastructure): ThreatAlert {
  const t = pick(threatCatalog);
  const magnitude = rnd(0.2, 1);
  const sev = scoreSeverity(magnitude);
  const ts = Date.now() - rndInt(0, 60 * 60 * 6) * 1000;
  return {
    id: uid("alt"),
    time: new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    timestamp: ts,
    infrastructureId: infra.id,
    infrastructureName: infra.name,
    infraType: infra.type,
    threatType: t.type,
    category: t.category,
    severity: sev,
    confidence: aiConfidence(magnitude),
    status: pick<ThreatAlert["status"]>(["Active", "Active", "Investigating", "Resolved"]),
    assignedTeam: pick(teams),
    description: `${t.type} observed on ${infra.name} (${infra.type}) in ${infra.location}.`,
  };
}

export function makeRecommendation(alert: ThreatAlert): Recommendation {
  const actions = Array.from(new Set([pick(actionsPool), pick(actionsPool), pick(actionsPool)]));
  return {
    id: uid("rec"),
    alertId: alert.id,
    infrastructureName: alert.infrastructureName,
    title: `Mitigation for ${alert.threatType}`,
    rootCause: pick(rootCauses),
    riskLevel: alert.severity,
    actions,
    estimatedImpact:
      alert.severity === "Critical" ? "Potential full outage · $250k+/hr"
      : alert.severity === "High" ? "Partial service degradation · $60k/hr"
      : alert.severity === "Medium" ? "Minor disruption · $12k/hr"
      : "Negligible operational impact",
    priority: priorityScore(alert.severity, alert.confidence),
    confidence: alert.confidence,
    status: alert.status === "Resolved" ? "Resolved" : pick(["Pending", "Assigned"]),
  };
}

const firstNames = ["Ava", "Liam", "Noah", "Maya", "Ethan", "Zara", "Omar", "Lena", "Kai", "Ivy", "Ravi", "Sofia", "Jonas", "Mira", "Leo", "Nina", "Diego", "Aisha", "Ben", "Tara"];
const lastNames = ["Chen", "Patel", "Novak", "Silva", "Khan", "Reyes", "Müller", "Okafor", "Rossi", "Haddad", "Kim", "Adler", "Costa", "Singh", "Brandt"];

export function makeUser(role?: User["role"]): User {
  const name = `${pick(firstNames)} ${pick(lastNames)}`;
  const r = role ?? pick<User["role"]>(["Admin", "Operator", "Operator", "Viewer", "Viewer"]);
  const colors = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];
  return {
    id: uid("usr"),
    name,
    email: name.toLowerCase().replace(" ", ".") + "@sentinel.ai",
    role: r,
    team: pick(teams),
    lastActive: `${rndInt(1, 59)}m ago`,
    avatarColor: pick(colors),
  };
}

export function makeNotification(alert: ThreatAlert): Notification {
  return {
    id: uid("ntf"),
    title: `${alert.severity} · ${alert.threatType}`,
    message: `${alert.infrastructureName} — confidence ${alert.confidence}%`,
    severity: alert.severity,
    time: timeAgo(alert.timestamp),
    timestamp: alert.timestamp,
    read: Math.random() > 0.5,
  };
}

const reportTypes: Report["type"][] = ["Incident", "Infrastructure", "Threat", "Maintenance"];
export function makeReport(i: number): Report {
  const type = reportTypes[i % reportTypes.length];
  return {
    id: uid("rpt"),
    title: `${type} Report — ${new Date(Date.now() - i * 86400000).toLocaleDateString()}`,
    type,
    createdAt: new Date(Date.now() - i * 86400000).toLocaleDateString(),
    author: `${pick(firstNames)} ${pick(lastNames)}`,
    size: `${rnd(0.4, 4.8).toFixed(1)} MB`,
    summary: `Automated ${type.toLowerCase()} analysis across monitored assets with AI-scored findings and recommended remediations.`,
  };
}

/* ------------------------------- seed all -------------------------------- */
export function seed() {
  // 10 infrastructures (one of each type + 3 extra)
  const infrastructures: Infrastructure[] = [
    ...infraTypes.map((t) => makeInfrastructure(t)),
    ...Array.from({ length: 3 }, () => makeInfrastructure()),
  ];
  // 100 alerts
  const alerts: ThreatAlert[] = Array.from({ length: 100 }, () =>
    makeAlert(pick(infrastructures))
  ).sort((a, b) => b.timestamp - a.timestamp);
  // 50 recommendations from the highest priority alerts
  const recommendations: Recommendation[] = alerts
    .slice()
    .sort((a, b) => priorityScore(b.severity, b.confidence) - priorityScore(a.severity, a.confidence))
    .slice(0, 50)
    .map(makeRecommendation);
  // 20 users (ensure at least a few admins)
  const users: User[] = [
    makeUser("Admin"), makeUser("Admin"),
    ...Array.from({ length: 18 }, () => makeUser()),
  ];
  // notifications from recent alerts
  const notifications: Notification[] = alerts.slice(0, 12).map(makeNotification);
  // reports
  const reports: Report[] = Array.from({ length: 8 }, (_, i) => makeReport(i));

  return { infrastructures, alerts, recommendations, users, notifications, reports };
}
