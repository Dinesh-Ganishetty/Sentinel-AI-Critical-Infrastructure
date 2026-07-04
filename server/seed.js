// ---------- Seed generators for the Sentinel AI backend ----------
// Produces realistic mock documents for all six collections.
import crypto from "node:crypto";

const rndInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const oid = () => crypto.randomBytes(12).toString("hex"); // Mongo-style ObjectId

const infraTypes = ["Hospital", "Airport", "Factory", "Bank", "Power Plant", "Water Supply", "Data Center"];
const cities = ["New York, US", "London, UK", "Singapore, SG", "Frankfurt, DE", "Tokyo, JP", "Sydney, AU", "Toronto, CA", "Dubai, AE"];
const teams = ["Blue Team Alpha", "Incident Response", "OT Security", "SOC Tier-2", "Field Ops", "Cyber Defense"];
const threats = [
  ["Ransomware beacon detected", "Cyber"], ["Unauthorized access attempt", "Cyber"], ["DDoS traffic surge", "Cyber"],
  ["Bearing vibration anomaly", "Equipment"], ["Coolant flow degradation", "Equipment"], ["Transformer overheating", "Equipment"],
  ["Voltage instability", "Operational"], ["Network latency spike", "Operational"], ["Sensor calibration drift", "Environmental"],
];
const roots = ["Aging hardware exceeding duty cycle", "Firmware vulnerability exploited", "Compromised credentials", "Thermal load beyond cooling capacity", "Misconfigured firewall rule"];
const actions = ["Isolate segment and block egress", "Rotate credentials + enforce MFA", "Schedule maintenance in 72h", "Engage backup power path", "Dispatch field crew", "Apply firmware patch"];
const names = ["Ava Chen", "Liam Patel", "Maya Novak", "Omar Khan", "Lena Reyes", "Kai Müller", "Sofia Rossi", "Ravi Singh"];

function scoreSeverity(m) { return m > 0.85 ? "Critical" : m > 0.6 ? "High" : m > 0.35 ? "Medium" : "Low"; }
function priority(sev, conf) { const w = { Critical: 40, High: 30, Medium: 18, Low: 8 }; return Math.min(100, Math.round(w[sev] + conf * 0.6)); }

export function seed() {
  // 10 infrastructures
  const infrastructure = Array.from({ length: 10 }, (_, i) => {
    const type = i < 7 ? infraTypes[i] : pick(infraTypes);
    const health = rndInt(48, 99);
    const total = rndInt(120, 900);
    return {
      _id: oid(), name: `${type} Site ${i + 1}`, type, location: pick(cities),
      status: health >= 80 ? "Healthy" : health >= 55 ? "Warning" : "Critical",
      healthScore: health, temperature: +(Math.random() * 56 + 18).toFixed(1),
      cpu: rndInt(20, 96), power: rndInt(35, 98), network: rndInt(120, 9800),
      aiConfidence: rndInt(70, 99), devicesOnline: total - rndInt(0, 40), devicesTotal: total,
      updatedAt: new Date().toISOString(),
    };
  });

  // 100 alerts
  const alerts = Array.from({ length: 100 }, () => {
    const inf = pick(infrastructure);
    const [type, category] = pick(threats);
    const m = Math.random();
    const sev = scoreSeverity(m);
    const conf = Math.round(Math.min(99, 60 + m * 38));
    return {
      _id: oid(), infrastructureId: inf._id, infrastructureName: inf.name, infraType: inf.type,
      threatType: type, category, severity: sev, confidence: conf,
      status: pick(["Active", "Active", "Investigating", "Resolved"]), assignedTeam: pick(teams),
      priority: priority(sev, conf), createdAt: new Date(Date.now() - rndInt(0, 86400) * 1000).toISOString(),
    };
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // 50 recommendations (from top-priority alerts)
  const recommendations = [...alerts].sort((a, b) => b.priority - a.priority).slice(0, 50).map((a) => ({
    _id: oid(), alertId: a._id, infrastructureName: a.infrastructureName,
    title: `Mitigation for ${a.threatType}`, rootCause: pick(roots),
    riskLevel: a.severity, actions: [pick(actions), pick(actions)],
    estimatedImpact: a.severity === "Critical" ? "Full outage · $250k+/hr" : a.severity === "High" ? "Degradation · $60k/hr" : "Minor · $12k/hr",
    priority: a.priority, confidence: a.confidence, status: a.status === "Resolved" ? "Resolved" : pick(["Pending", "Assigned"]),
  }));

  // 20 users (mix of roles; passwords are salted-hashed)
  const users = Array.from({ length: 20 }, (_, i) => {
    const name = pick(names) + ` ${i}`;
    const role = i < 2 ? "Admin" : i < 12 ? "Operator" : "Viewer";
    const salt = crypto.randomBytes(8).toString("hex");
    const hash = crypto.pbkdf2Sync("demo1234", salt, 1000, 32, "sha256").toString("hex");
    return { _id: oid(), name, email: name.toLowerCase().replace(/\s+/g, ".") + "@sentinel.ai", role, team: pick(teams), salt, hash, createdAt: new Date().toISOString() };
  });

  // notifications + reports
  const notifications = alerts.slice(0, 12).map((a) => ({
    _id: oid(), title: `${a.severity} · ${a.threatType}`, message: `${a.infrastructureName} — confidence ${a.confidence}%`,
    severity: a.severity, read: Math.random() > 0.5, createdAt: a.createdAt,
  }));
  const reports = Array.from({ length: 8 }, (_, i) => ({
    _id: oid(), title: `${pick(["Incident", "Infrastructure", "Threat", "Maintenance"])} Report ${i + 1}`,
    type: pick(["Incident", "Infrastructure", "Threat", "Maintenance"]), author: pick(names),
    size: `${(Math.random() * 4 + 0.4).toFixed(1)} MB`, createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  }));

  return { infrastructure, alerts, recommendations, users, notifications, reports };
}

export { oid, scoreSeverity, priority, pick, rndInt };
