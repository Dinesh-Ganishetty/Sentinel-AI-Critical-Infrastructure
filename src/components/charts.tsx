// ---------- Themed Chart.js wrappers ----------
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, RadialLinearScale, Filler, Tooltip, Legend, type ChartOptions,
} from "chart.js";
import { Line, Bar, Doughnut, Radar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, RadialLinearScale, Filler, Tooltip, Legend
);

ChartJS.defaults.color = "#94a3b8";
ChartJS.defaults.font.family = "Inter, sans-serif";
ChartJS.defaults.font.size = 11;

const grid = { color: "rgba(148,163,184,0.08)" };
const baseOpts: ChartOptions<any> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { backgroundColor: "#0b1120", borderColor: "#334155", borderWidth: 1, padding: 10 } },
  animation: { duration: 800 },
};

function grad(ctx: CanvasRenderingContext2D, area: any, color: string) {
  if (!area) return color + "22";
  const g = ctx.createLinearGradient(0, area.top, 0, area.bottom);
  g.addColorStop(0, color + "66");
  g.addColorStop(1, color + "00");
  return g;
}

export function LineChart({ labels, data, color = "#2563eb", label = "" }: { labels: string[]; data: number[]; color?: string; label?: string }) {
  return (
    <Line
      data={{
        labels,
        datasets: [{
          label, data, borderColor: color, borderWidth: 2, tension: 0.4, pointRadius: 0, pointHoverRadius: 4,
          fill: true,
          backgroundColor: (c: any) => grad(c.chart.ctx, c.chart.chartArea, color),
        }],
      }}
      options={{ ...baseOpts, scales: { x: { grid: { display: false } }, y: { grid, beginAtZero: true } } }}
    />
  );
}

export function MultiLineChart({ labels, series }: { labels: string[]; series: { label: string; data: number[]; color: string }[] }) {
  return (
    <Line
      data={{
        labels,
        datasets: series.map((s) => ({
          label: s.label, data: s.data, borderColor: s.color, borderWidth: 2, tension: 0.4, pointRadius: 0, pointHoverRadius: 4,
          fill: true, backgroundColor: (c: any) => grad(c.chart.ctx, c.chart.chartArea, s.color),
        })),
      }}
      options={{ ...baseOpts, plugins: { ...baseOpts.plugins, legend: { display: true, labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true } } }, scales: { x: { grid: { display: false } }, y: { grid, beginAtZero: true } } }}
    />
  );
}

export function BarChart({ labels, data, colors }: { labels: string[]; data: number[]; colors?: string[] }) {
  return (
    <Bar
      data={{ labels, datasets: [{ data, backgroundColor: colors ?? "#2563eb", borderRadius: 6, barThickness: 18 }] }}
      options={{ ...baseOpts, scales: { x: { grid: { display: false } }, y: { grid, beginAtZero: true } } }}
    />
  );
}

export function DoughnutChart({ labels, data, colors }: { labels: string[]; data: number[]; colors: string[] }) {
  return (
    <Doughnut
      data={{ labels, datasets: [{ data, backgroundColor: colors, borderColor: "#172033", borderWidth: 3, hoverOffset: 6 }] }}
      options={{ ...baseOpts, cutout: "68%", plugins: { ...baseOpts.plugins, legend: { display: true, position: "bottom", labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, padding: 14 } } } }}
    />
  );
}

export function RadarChart({ labels, data, color = "#2563eb" }: { labels: string[]; data: number[]; color?: string }) {
  return (
    <Radar
      data={{ labels, datasets: [{ data, borderColor: color, backgroundColor: color + "33", borderWidth: 2, pointBackgroundColor: color }] }}
      options={{
        ...baseOpts,
        scales: { r: { grid: { color: "rgba(148,163,184,0.15)" }, angleLines: { color: "rgba(148,163,184,0.15)" }, pointLabels: { color: "#94a3b8", font: { size: 10 } }, ticks: { display: false, backdropColor: "transparent" }, beginAtZero: true, max: 100 } },
      }}
    />
  );
}
