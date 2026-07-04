// ---------- Central live data store v2 (ultra pro) ----------
// Features:
//   - Smooth realistic telemetry (Perlin-like noise)
//   - Scripted incident scenarios
//   - Team activity simulation
//   - localStorage persistence (survives refresh)
//   - Demo mode for showcasing scenarios

import { useSyncExternalStore } from "react";
import type {
  Infrastructure, ThreatAlert, Recommendation, User, Notification, Report, AlertStatus,
} from "./types";
import {
  seed, makeAlert, makeRecommendation, makeNotification, pick, clamp, rndInt,
  statusFromHealth, nowTime, timeAgo, uid,
} from "./simulator";
import { makeTelemetry, type Telemetry } from "./telemetry";
import { buildScenarios, type Scenario, type ScenarioStep } from "./scenarios";
import { loadSnapshot, queueSave } from "./persistence";
import { makeTeamActivity, type TeamActivity } from "./team";

interface InfraWithTelemetry extends Infrastructure {
  _telemetry: Telemetry;
}

interface State {
  infrastructures: InfraWithTelemetry[];
  alerts: ThreatAlert[];
  recommendations: Recommendation[];
  users: User[];
  notifications: Notification[];
  reports: Report[];
  threatTrend: number[];
  energyTrend: number[];
  networkTrend: number[];
  teamActivity: TeamActivity[];
  scenarios: Scenario[];
  activeScenario: { id: string; startedAt: number; currentStep: number } | null;
  uptime: number; // ms since started
  dataFlowRate: number; // events/sec
}

/* -------- helpers to rebuild state -------- */
function attachTelemetry(infras: Infrastructure[]): InfraWithTelemetry[] {
  return infras.map((i) => ({
    ...i,
    _telemetry: makeTelemetry({
      tempBase: i.temperature, cpuBase: i.cpu, powerBase: i.power,
      networkBase: i.network, healthBase: i.healthScore,
    }),
  }));
}

function initialState(): State {
  // Try to restore from localStorage
  const restored = loadSnapshot();
  if (restored) {
    try {
      return {
        ...restored,
        infrastructures: attachTelemetry(restored.infrastructures.map(({ _telemetry, ...rest }: any) => rest)),
        teamActivity: restored.teamActivity ?? [],
        scenarios: buildScenarios(restored.infrastructures),
        activeScenario: null,
        uptime: restored.uptime ?? 0,
        dataFlowRate: 0,
      };
    } catch { /* corrupted, fall through */ }
  }
  const s = seed();
  return {
    ...s,
    infrastructures: attachTelemetry(s.infrastructures),
    threatTrend: Array.from({ length: 24 }, () => rndInt(4, 30)),
    energyTrend: Array.from({ length: 24 }, () => rndInt(40, 95)),
    networkTrend: Array.from({ length: 24 }, () => rndInt(120, 900)),
    teamActivity: Array.from({ length: 5 }, () => makeTeamActivity()),
    scenarios: buildScenarios(s.infrastructures),
    activeScenario: null,
    uptime: 0,
    dataFlowRate: 0,
  };
}

let state: State = initialState();
const startedAt = Date.now();

const listeners = new Set<() => void>();
function emit(persist = true) {
  state = { ...state, uptime: Date.now() - startedAt };
  listeners.forEach((l) => l());
  if (persist) queueSave(serializeForPersist());
}
function serializeForPersist() {
  // Strip functions/telemetry classes before saving
  return {
    infrastructures: state.infrastructures.map(({ _telemetry, ...rest }) => rest),
    alerts: state.alerts, recommendations: state.recommendations, users: state.users,
    notifications: state.notifications, reports: state.reports,
    threatTrend: state.threatTrend, energyTrend: state.energyTrend, networkTrend: state.networkTrend,
    teamActivity: state.teamActivity, uptime: state.uptime,
  };
}

function subscribe(cb: () => void) { listeners.add(cb); return () => listeners.delete(cb); }
export function getState() { return state; }

/* --------------------------- live ticking ------------------------------ */
let started = false;
let eventsLastSec = 0;
export function startEngine() {
  if (started) return;
  started = true;

  // Uptime ticker (every 1s)
  setInterval(() => { state.dataFlowRate = eventsLastSec; eventsLastSec = 0; emit(false); }, 1000);

  // Smooth telemetry tick (every 2s) — realistic sensor drift
  setInterval(() => {
    let changed = false;
    state.infrastructures = state.infrastructures.map((i) => {
      const t = i._telemetry;
      const temp = +t.temperature.tick().toFixed(1);
      const cpu = Math.round(t.cpu.tick());
      const power = Math.round(t.power.tick());
      const network = Math.round(t.network.tick());
      const health = Math.round(t.health.tick());
      const status = statusFromHealth(health);
      const history = [...i.history.slice(1), health];
      if (temp !== i.temperature || cpu !== i.cpu || power !== i.power || network !== i.network || health !== i.healthScore || status !== i.status) {
        changed = true;
        return { ...i, temperature: temp, cpu, power, network, network2: network, healthScore: health, status, history, lastUpdated: nowTime() };
      }
      return i;
    }) as InfraWithTelemetry[];
    if (changed) emit(false);
  }, 2000);

  // Generate ambient alerts + team activity (every 6s — slower = more realistic)
  setInterval(() => {
    const infra = pick(state.infrastructures);
    const alert = makeAlert(infra);
    alert.timestamp = Date.now();
    alert.time = nowTime();
    alert.status = "Active";
    state.alerts = [alert, ...state.alerts].slice(0, 300);
    eventsLastSec += 1;

    if (alert.severity === "Critical" || alert.severity === "High") {
      state.recommendations = [makeRecommendation(alert), ...state.recommendations].slice(0, 150);
      state.notifications = [makeNotification(alert), ...state.notifications].slice(0, 40);
    }

    const critNow = state.alerts.filter((a) => a.severity === "Critical" && a.status !== "Resolved").length;
    state.threatTrend = [...state.threatTrend.slice(1), clamp(critNow + rndInt(0, 12), 0, 60)];
    state.energyTrend = [...state.energyTrend.slice(1), rndInt(40, 95)];
    state.networkTrend = [...state.networkTrend.slice(1), rndInt(120, 900)];
    emit();
  }, 6000);

  // Team activity (every 8s) — simulates other operators working
  setInterval(() => {
    state.teamActivity = [makeTeamActivity(), ...state.teamActivity].slice(0, 30);
    eventsLastSec += 1;
    emit();
  }, 8000);

  // Refresh relative times (every 30s)
  setInterval(() => {
    state.notifications = state.notifications.map((n) => ({ ...n, time: timeAgo(n.timestamp) }));
    emit(false);
  }, 30000);
}

/* --------------------------- scenarios --------------------------------- */
export const scenarios = {
  start(scenarioId: string) {
    const scenario = state.scenarios.find((s) => s.id === scenarioId);
    if (!scenario) return;
    state.activeScenario = { id: scenarioId, startedAt: Date.now(), currentStep: 0 };
    emit();

    // Schedule each step
    scenario.steps.forEach((step, idx) => {
      setTimeout(() => executeScenarioStep(scenario, step, idx), step.delay);
    });
  },
  stop() { state.activeScenario = null; emit(); },
};

function executeScenarioStep(scenario: Scenario, step: ScenarioStep, idx: number) {
  if (!state.activeScenario || state.activeScenario.id !== scenario.id) return;
  state.activeScenario = { ...state.activeScenario, currentStep: idx };
  eventsLastSec += 1;

  if (step.type === "alert") {
    const alert: ThreatAlert = {
      id: uid("alt"),
      time: nowTime(),
      timestamp: Date.now(),
      ...step.payload,
      status: "Active",
      assignedTeam: "SOC Tier-2",
    };
    state.alerts = [alert, ...state.alerts].slice(0, 300);
    state.notifications = [{
      id: uid("ntf"), title: `${alert.severity} · ${alert.threatType}`,
      message: `${alert.infrastructureName} — confidence ${alert.confidence}%`,
      severity: alert.severity, time: "now", timestamp: Date.now(), read: false,
    }, ...state.notifications].slice(0, 40);
    // Auto-generate matching recommendation if this is step 0
    if (idx === 0) {
      const nextStep = scenario.steps.find((s, i) => i > idx && s.type === "recommendation");
      if (nextStep) {
        // will be created when that step executes
      }
    }
  } else if (step.type === "telemetry") {
    state.infrastructures = state.infrastructures.map((i) => {
      if (i.id !== step.payload.id) return i;
      const t = i._telemetry;
      if (step.payload.temperature != null) t.temperature.set(step.payload.temperature);
      if (step.payload.health != null) t.health.set(step.payload.health);
      return { ...i, temperature: step.payload.temperature ?? i.temperature, healthScore: step.payload.health ?? i.healthScore, status: statusFromHealth(step.payload.health ?? i.healthScore), lastUpdated: nowTime() };
    }) as InfraWithTelemetry[];
  } else if (step.type === "recommendation") {
    const rec: Recommendation = {
      id: uid("rec"),
      alertId: state.alerts[step.payload.alertRef ?? 0]?.id ?? "",
      priority: step.payload.riskLevel === "Critical" ? 95 : 75,
      confidence: 92,
      status: "Pending",
      ...step.payload,
    };
    state.recommendations = [rec, ...state.recommendations].slice(0, 150);
  } else if (step.type === "team") {
    state.teamActivity = [{
      id: uid("ta"), timestamp: Date.now(),
      analyst: step.payload.analyst, avatarColor: "#2563eb",
      action: step.payload.action, target: step.payload.team ? `via ${step.payload.team}` : undefined,
    }, ...state.teamActivity].slice(0, 30);
  }
  emit();
}

/* ------------------------------- mutations ------------------------------- */
export const actions = {
  addInfrastructure(data: Partial<Infrastructure>) {
    const base = seed().infrastructures[0];
    const item: InfraWithTelemetry = {
      ...base, ...data, id: `inf-${Date.now()}`, lastUpdated: nowTime(),
      history: Array.from({ length: 20 }, () => (data.healthScore ?? 90) + rndInt(-8, 8)),
      _telemetry: makeTelemetry({ healthBase: data.healthScore ?? 90 }),
    } as InfraWithTelemetry;
    state.infrastructures = [item, ...state.infrastructures];
    state.scenarios = buildScenarios(state.infrastructures);
    emit();
    return item;
  },
  updateInfrastructure(id: string, data: Partial<Infrastructure>) {
    state.infrastructures = state.infrastructures.map((i) => (i.id === id ? { ...i, ...data, lastUpdated: nowTime() } : i)) as InfraWithTelemetry[];
    emit();
  },
  deleteInfrastructure(id: string) {
    state.infrastructures = state.infrastructures.filter((i) => i.id !== id);
    emit();
  },
  setAlertStatus(id: string, status: AlertStatus) {
    state.alerts = state.alerts.map((a) => (a.id === id ? { ...a, status } : a));
    state.recommendations = state.recommendations.map((r) =>
      r.alertId === id ? { ...r, status: status === "Resolved" ? "Resolved" : "Assigned" } : r
    );
    emit();
  },
  assignAlert(id: string, team: string) {
    state.alerts = state.alerts.map((a) => (a.id === id ? { ...a, assignedTeam: team, status: "Investigating" } : a));
    emit();
  },
  setRecommendationStatus(id: string, status: Recommendation["status"]) {
    state.recommendations = state.recommendations.map((r) => (r.id === id ? { ...r, status } : r));
    emit();
  },
  markNotificationRead(id: string) {
    state.notifications = state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    emit();
  },
  markAllRead() {
    state.notifications = state.notifications.map((n) => ({ ...n, read: true }));
    emit();
  },
  addReport(report: Report) {
    state.reports = [report, ...state.reports];
    emit();
  },
  refreshNotificationTimes() {
    state.notifications = state.notifications.map((n) => ({ ...n, time: timeAgo(n.timestamp) }));
    emit();
  },
};

/* -------------------------------- hook ----------------------------------- */
export function useStore(): State { return useSyncExternalStore(subscribe, getState, getState); }

/* ---------------------------- derived stats ------------------------------ */
export function useStats() {
  const s = useStore();
  const activeAlerts = s.alerts.filter((a) => a.status !== "Resolved");
  const critical = s.alerts.filter((a) => a.severity === "Critical" && a.status !== "Resolved");
  const resolved = s.alerts.filter((a) => a.status === "Resolved");
  const online = s.infrastructures.reduce((n, i) => n + i.devicesOnline, 0);
  const totalDevices = s.infrastructures.reduce((n, i) => n + i.devicesTotal, 0);
  const avgHealth = Math.round(s.infrastructures.reduce((n, i) => n + i.healthScore, 0) / Math.max(1, s.infrastructures.length));
  const threatScore = clamp(Math.round(critical.length * 4 + activeAlerts.length * 0.4 + (100 - avgHealth) * 0.6), 0, 100);
  return {
    totalInfrastructure: s.infrastructures.length,
    totalAlerts: s.alerts.length,
    criticalAlerts: critical.length,
    resolvedAlerts: resolved.length,
    threatScore, devicesOnline: online, totalDevices, avgHealth,
  };
}
