// ---------- Scripted incident scenarios ----------
// Realistic incident sequences that play out over minutes — mimics real SOC
// situations like a transformer overheating or a ransomware beacon appearing.

import type { Infrastructure } from "./types";
import { pick } from "./simulator";

export interface ScenarioStep {
  delay: number; // ms after scenario start
  type: "alert" | "update" | "recommendation" | "telemetry" | "team";
  payload: any;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  steps: ScenarioStep[];
}

const teams = ["Blue Team Alpha", "Incident Response", "OT Security", "SOC Tier-2", "Field Ops", "Cyber Defense"];
const analysts = ["Ava Chen", "Liam Patel", "Maya Novak", "Omar Khan", "Lena Reyes"];

export function buildScenarios(infras: Infrastructure[]): Scenario[] {
  const powerPlant = infras.find((i) => i.type === "Power Plant") ?? infras[0];
  const hospital = infras.find((i) => i.type === "Hospital") ?? infras[1];
  const bank = infras.find((i) => i.type === "Bank") ?? infras[2];
  const dataCenter = infras.find((i) => i.type === "Data Center") ?? infras[3];

  return [
    {
      id: "scenario-transformer",
      title: "Transformer Overheating",
      description: "Power grid transformer shows thermal runaway pattern — potential catastrophic failure in 90 minutes.",
      icon: "⚡",
      category: "Equipment",
      steps: [
        { delay: 0, type: "alert", payload: {
          threatType: "Transformer temperature rising above threshold",
          category: "Equipment", severity: "High", confidence: 88,
          infrastructureId: powerPlant.id, infrastructureName: powerPlant.name, infraType: powerPlant.type,
          description: `Temperature at ${powerPlant.name} climbed from 62°C to 74°C in 18 minutes.`,
        }},
        { delay: 8000, type: "telemetry", payload: { id: powerPlant.id, temperature: 78, health: 62 } },
        { delay: 14000, type: "recommendation", payload: {
          alertRef: 0, infrastructureName: powerPlant.name,
          title: "Mitigation for transformer thermal runaway",
          rootCause: "Cooling fan failure on phase-B unit — oil temperature exceeding rated envelope",
          riskLevel: "High",
          actions: [
            "Reduce load to 60% immediately via SCADA",
            "Dispatch field crew with thermal imaging camera",
            "Prepare backup transformer for failover within 45 minutes",
          ],
          estimatedImpact: "Potential 4-hour outage serving 12,000 customers · $180k/hr",
        }},
        { delay: 22000, type: "team", payload: { analyst: pick(analysts), action: "acknowledged", team: pick(teams) } },
        { delay: 30000, type: "telemetry", payload: { id: powerPlant.id, temperature: 82, health: 54 } },
        { delay: 38000, type: "alert", payload: {
          threatType: "Transformer approaching critical temperature",
          category: "Equipment", severity: "Critical", confidence: 95,
          infrastructureId: powerPlant.id, infrastructureName: powerPlant.name, infraType: powerPlant.type,
          description: `Oil temperature reached 82°C — emergency load shedding required.`,
        }},
        { delay: 48000, type: "team", payload: { analyst: pick(analysts), action: "load shedding initiated", team: "Field Ops" } },
        { delay: 60000, type: "telemetry", payload: { id: powerPlant.id, temperature: 71, health: 72 } },
      ],
    },
    {
      id: "scenario-ransomware",
      title: "Ransomware Beacon Detected",
      description: "Cobalt Strike beacon identified on endpoint — lateral movement attempt in progress.",
      icon: "🛡️",
      category: "Cyber",
      steps: [
        { delay: 0, type: "alert", payload: {
          threatType: "Cobalt Strike beacon to external C2 server",
          category: "Cyber", severity: "Critical", confidence: 96,
          infrastructureId: bank.id, infrastructureName: bank.name, infraType: bank.type,
          description: "Endpoint WS-FIN-0421 contacting 185.220.101.42:443 every 60s with encrypted payload.",
        }},
        { delay: 6000, type: "recommendation", payload: {
          alertRef: 0, infrastructureName: bank.name,
          title: "Contain Cobalt Strike compromise",
          rootCause: "Phishing email delivered Cobalt Strike payload via malicious macro (CVE-2023-36884)",
          riskLevel: "Critical",
          actions: [
            "Isolate endpoint WS-FIN-0421 from network immediately",
            "Block egress to 185.220.101.0/24 at perimeter firewall",
            "Hunt for lateral movement using EDR telemetry",
            "Reset credentials for user j.martinez@bank (initial vector)",
          ],
          estimatedImpact: "Data exfiltration in progress · potential regulatory breach · $2.4M average ransom",
        }},
        { delay: 12000, type: "team", payload: { analyst: "Ava Chen", action: "isolated endpoint", team: "Blue Team Alpha" } },
        { delay: 20000, type: "alert", payload: {
          threatType: "Lateral movement attempt via SMB (445/TCP)",
          category: "Cyber", severity: "High", confidence: 91,
          infrastructureId: bank.id, infrastructureName: bank.name, infraType: bank.type,
          description: "WS-FIN-0421 attempted authentication against 3 additional workstations.",
        }},
        { delay: 28000, type: "team", payload: { analyst: "Omar Khan", action: "blocked egress range", team: "SOC Tier-2" } },
        { delay: 36000, type: "alert", payload: {
          threatType: "Credential harvesting tool detected (Mimikatz)",
          category: "Cyber", severity: "High", confidence: 89,
          infrastructureId: bank.id, infrastructureName: bank.name, infraType: bank.type,
          description: "Mimikatz execution on WS-FIN-0421 at 14:23:41 UTC.",
        }},
        { delay: 48000, type: "team", payload: { analyst: "Lena Reyes", action: "initiated full credential rotation", team: "Incident Response" } },
      ],
    },
    {
      id: "scenario-mri-failure",
      title: "MRI Cooling System Failure",
      description: "Hospital MRI unit helium cooling compromised — quench risk detected.",
      icon: "🏥",
      category: "Equipment",
      steps: [
        { delay: 0, type: "alert", payload: {
          threatType: "MRI helium pressure dropping below safe threshold",
          category: "Equipment", severity: "High", confidence: 92,
          infrastructureId: hospital.id, infrastructureName: hospital.name, infraType: hospital.type,
          description: "MRI-Unit-2 helium pressure at 3.8 psi (min safe: 4.2 psi). Chiller outlet temp rising.",
        }},
        { delay: 8000, type: "recommendation", payload: {
          alertRef: 0, infrastructureName: hospital.name,
          title: "Prevent MRI quench event",
          rootCause: "Coldhead compressor degradation — 72-hour MTBF exceeded",
          riskLevel: "High",
          actions: [
            "Cancel non-critical MRI scans scheduled in next 4 hours",
            "Dispatch biomedical engineering team to Unit-2",
            "Verify backup chiller operational readiness",
            "Notify radiology director and on-call physicist",
          ],
          estimatedImpact: "Quench event = $250k helium loss + 6-week downtime + patient safety risk",
        }},
        { delay: 16000, type: "team", payload: { analyst: pick(analysts), action: "contacted radiology director", team: "Field Ops" } },
        { delay: 26000, type: "alert", payload: {
          threatType: "MRI chiller outlet temperature critical",
          category: "Equipment", severity: "Critical", confidence: 94,
          infrastructureId: hospital.id, infrastructureName: hospital.name, infraType: hospital.type,
          description: "Chiller outlet reached 18°C (max 15°C). Helium pressure 3.4 psi.",
        }},
        { delay: 36000, type: "team", payload: { analyst: pick(analysts), action: "backup chiller activated", team: "Biomedical Engineering" } },
      ],
    },
    {
      id: "scenario-ddos",
      title: "DDoS Attack on Data Center",
      description: "Volumetric DDoS attack targeting edge infrastructure — 40+ Gbps inbound.",
      icon: "🗄️",
      category: "Cyber",
      steps: [
        { delay: 0, type: "alert", payload: {
          threatType: "Volumetric DDoS — 42 Gbps inbound",
          category: "Cyber", severity: "Critical", confidence: 98,
          infrastructureId: dataCenter.id, infrastructureName: dataCenter.name, infraType: dataCenter.type,
          description: "UDP amplification attack from 1,200+ sources targeting edge POP.",
        }},
        { delay: 5000, type: "recommendation", payload: {
          alertRef: 0, infrastructureName: dataCenter.name,
          title: "Mitigate volumetric DDoS",
          rootCause: "Coordinated UDP/NTP amplification from botnet",
          riskLevel: "Critical",
          actions: [
            "Engage upstream scrubbing center (Cloudflare/Arbor)",
            "Enable GeoIP blocklist for top 12 source countries",
            "Rate-limit UDP/53, UDP/123, TCP/80 at edge",
            "Alert CDN customers via status page",
          ],
          estimatedImpact: "Customer-facing outage in 8 min if unmitigated · SLA credits $420k/day",
        }},
        { delay: 12000, type: "team", payload: { analyst: pick(analysts), action: "engaged upstream scrubbing", team: "OT Security" } },
        { delay: 22000, type: "alert", payload: {
          threatType: "DDoS shifting to Layer 7 HTTP flood",
          category: "Cyber", severity: "High", confidence: 90,
          infrastructureId: dataCenter.id, infrastructureName: dataCenter.name, infraType: dataCenter.type,
          description: "Attack pattern shifted — 180k req/s HTTP flood targeting /api/auth.",
        }},
        { delay: 32000, type: "team", payload: { analyst: pick(analysts), action: "WAF rules updated", team: "Blue Team Alpha" } },
        { delay: 44000, type: "alert", payload: {
          threatType: "DDoS attack subsiding",
          category: "Cyber", severity: "Medium", confidence: 85,
          infrastructureId: dataCenter.id, infrastructureName: dataCenter.name, infraType: dataCenter.type,
          description: "Traffic volume dropped to 8 Gbps. Monitoring for second wave.",
        }},
      ],
    },
  ];
}

export const teamAnalysts = analysts;
