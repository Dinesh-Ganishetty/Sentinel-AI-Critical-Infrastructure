// ---------- Shared domain types for Sentinel AI ----------

export type Role = "Admin" | "Operator" | "Viewer";

export type InfraType =
  | "Hospital"
  | "Airport"
  | "Factory"
  | "Bank"
  | "Power Plant"
  | "Water Supply"
  | "Data Center";

export type HealthStatus = "Healthy" | "Warning" | "Critical";
export type Severity = "Critical" | "High" | "Medium" | "Low";
export type AlertStatus = "Active" | "Investigating" | "Resolved";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  team: string;
  lastActive: string;
  avatarColor: string;
}

export interface Infrastructure {
  id: string;
  name: string;
  type: InfraType;
  location: string;
  status: HealthStatus;
  healthScore: number; // 0-100
  temperature: number; // °C
  cpu: number; // %
  power: number; // % load
  network: number; // Mbps
  aiConfidence: number; // %
  devicesOnline: number;
  devicesTotal: number;
  lastUpdated: string;
  history: number[]; // health history for sparkline
}

export interface ThreatAlert {
  id: string;
  time: string;
  timestamp: number;
  infrastructureId: string;
  infrastructureName: string;
  infraType: InfraType;
  threatType: string;
  category: "Cyber" | "Equipment" | "Operational" | "Environmental";
  severity: Severity;
  confidence: number; // %
  status: AlertStatus;
  assignedTeam: string;
  description: string;
}

export interface Recommendation {
  id: string;
  alertId: string;
  infrastructureName: string;
  title: string;
  rootCause: string;
  riskLevel: Severity;
  actions: string[];
  estimatedImpact: string;
  priority: number; // 1-100
  confidence: number; // %
  status: "Pending" | "Assigned" | "Resolved";
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  time: string;
  timestamp: number;
  read: boolean;
}

export interface Report {
  id: string;
  title: string;
  type: "Incident" | "Infrastructure" | "Threat" | "Maintenance";
  createdAt: string;
  author: string;
  size: string;
  summary: string;
}
