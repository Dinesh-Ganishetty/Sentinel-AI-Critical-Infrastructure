// ---------- Realistic telemetry generator (Perlin-like smooth noise) ----------
// Produces believable sensor data instead of random jumps — values drift
// smoothly with occasional spikes, just like real equipment telemetry.

export class SmoothMetric {
  private value: number;
  private drift: number;
  private min: number;
  private max: number;
  private volatility: number;
  private baseline: number;
  private spikeProb: number;

  constructor(opts: {
    initial: number;
    min: number;
    max: number;
    volatility?: number;
    spikeProb?: number;
  }) {
    this.value = opts.initial;
    this.baseline = opts.initial;
    this.min = opts.min;
    this.max = opts.max;
    this.volatility = opts.volatility ?? 0.05;
    this.spikeProb = opts.spikeProb ?? 0.01;
    this.drift = 0;
  }

  tick(): number {
    // Mean-reverting Ornstein-Uhlenstein-ish process
    const meanRevert = (this.baseline - this.value) * 0.02;
    const noise = (Math.random() - 0.5) * this.volatility * (this.max - this.min);
    this.drift = this.drift * 0.85 + noise;

    // Rare spikes (like a real transient)
    const spike = Math.random() < this.spikeProb
      ? (Math.random() - 0.5) * (this.max - this.min) * 0.3
      : 0;

    this.value = Math.max(this.min, Math.min(this.max, this.value + meanRevert + this.drift + spike));
    return this.value;
  }

  get() { return this.value; }
  set(v: number) { this.value = v; }
  setBaseline(v: number) { this.baseline = v; }
}

// Factory for common telemetry
export function makeTelemetry(opts: {
  tempBase?: number; cpuBase?: number; powerBase?: number; networkBase?: number; healthBase?: number;
}) {
  return {
    temperature: new SmoothMetric({ initial: opts.tempBase ?? 32, min: 15, max: 85, volatility: 0.04, spikeProb: 0.008 }),
    cpu: new SmoothMetric({ initial: opts.cpuBase ?? 55, min: 5, max: 99, volatility: 0.08, spikeProb: 0.015 }),
    power: new SmoothMetric({ initial: opts.powerBase ?? 62, min: 20, max: 99, volatility: 0.05, spikeProb: 0.005 }),
    network: new SmoothMetric({ initial: opts.networkBase ?? 2400, min: 80, max: 9900, volatility: 0.06, spikeProb: 0.01 }),
    health: new SmoothMetric({ initial: opts.healthBase ?? 85, min: 30, max: 100, volatility: 0.015, spikeProb: 0.003 }),
  };
}

export type Telemetry = ReturnType<typeof makeTelemetry>;
