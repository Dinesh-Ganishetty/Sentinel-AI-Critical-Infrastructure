// ---------- Global Threat Map: SVG world with live attack arcs ----------
import { useMemo } from "react";
import { motion } from "framer-motion";
import { useStore } from "../lib/store";

// Approx lon/lat → simple equirectangular projection into a 1000x500 viewbox.
const proj = (lon: number, lat: number): [number, number] => [((lon + 180) / 360) * 1000, ((90 - lat) / 180) * 500];

const cityCoords: Record<string, [number, number]> = {
  "New York, US": [-74, 40.7], "London, UK": [-0.1, 51.5], "Singapore, SG": [103.8, 1.35],
  "Frankfurt, DE": [8.7, 50.1], "Tokyo, JP": [139.7, 35.7], "Sydney, AU": [151.2, -33.9],
  "Toronto, CA": [-79.4, 43.7], "Dubai, AE": [55.3, 25.2], "Mumbai, IN": [72.9, 19.1], "São Paulo, BR": [-46.6, -23.5],
};

const HQ: [number, number] = proj(-98, 39); // US ops center

export function ThreatMap() {
  const store = useStore();

  const nodes = useMemo(() => {
    return store.infrastructures.map((i) => {
      const c = cityCoords[i.location] ?? [0, 20];
      const [x, y] = proj(c[0], c[1]);
      return { id: i.id, x, y, status: i.status, name: i.name };
    });
  }, [store.infrastructures]);

  // recent critical/high alerts drive attack arcs
  const arcs = useMemo(() => {
    return store.alerts.filter((a) => a.severity === "Critical" || a.severity === "High").slice(0, 6).map((a) => {
      const inf = store.infrastructures.find((i) => i.id === a.infrastructureId);
      const c = inf ? (cityCoords[inf.location] ?? [0, 20]) : [0, 20];
      const [x, y] = proj(c[0], c[1]);
      return { id: a.id, x, y, sev: a.severity };
    });
  }, [store.alerts, store.infrastructures]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-700/50 bg-[#0b1120]">
      <svg viewBox="0 0 1000 500" className="h-full w-full">
        {/* dotted-grid earth backdrop */}
        <defs>
          <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="rgba(37,99,235,0.18)" />
          </pattern>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(37,99,235,0.15)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <rect width="1000" height="500" fill="url(#glow)" />
        {/* simplified continents as blocks for a "hologram" feel */}
        <g fill="url(#dots)" opacity="0.9">
          <path d="M120,120 Q200,90 280,130 L300,220 Q220,260 150,240 Z" />
          <path d="M250,270 Q300,300 320,380 L280,440 Q240,400 230,330 Z" />
          <path d="M460,110 Q520,90 560,120 L555,180 Q500,200 470,170 Z" />
          <path d="M470,200 Q540,210 560,300 L520,400 Q470,360 460,270 Z" />
          <path d="M580,120 Q720,80 860,130 L880,220 Q760,250 620,220 Z" />
          <path d="M780,340 Q840,320 880,360 L860,410 Q810,400 785,375 Z" />
        </g>

        {/* attack arcs from nodes → HQ */}
        {arcs.map((a, i) => {
          const midX = (a.x + HQ[0]) / 2;
          const midY = Math.min(a.y, HQ[1]) - 60;
          const color = a.sev === "Critical" ? "#ef4444" : "#f59e0b";
          const path = `M${a.x},${a.y} Q${midX},${midY} ${HQ[0]},${HQ[1]}`;
          return (
            <g key={a.id}>
              <path d={path} fill="none" stroke={color} strokeWidth="1.4" strokeOpacity="0.35" />
              <motion.circle r="3" fill={color}
                initial={{ offsetDistance: "0%" }}
                animate={{ offsetDistance: "100%" }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }}
                style={{ offsetPath: `path("${path}")` } as any}
              />
            </g>
          );
        })}

        {/* nodes */}
        {nodes.map((n) => {
          const color = n.status === "Healthy" ? "#10b981" : n.status === "Warning" ? "#f59e0b" : "#ef4444";
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="9" fill={color} opacity="0.15">
                <animate attributeName="r" values="6;16;6" dur="2.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.3;0;0.3" dur="2.5s" repeatCount="indefinite" />
              </circle>
              <circle cx={n.x} cy={n.y} r="3.2" fill={color} />
            </g>
          );
        })}

        {/* HQ marker */}
        <g>
          <circle cx={HQ[0]} cy={HQ[1]} r="5" fill="#2563eb" />
          <circle cx={HQ[0]} cy={HQ[1]} r="10" fill="none" stroke="#2563eb" strokeWidth="1.5" opacity="0.6">
            <animate attributeName="r" values="8;20;8" dur="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;0;0.6" dur="3s" repeatCount="indefinite" />
          </circle>
        </g>
      </svg>

      {/* Legend */}
      <div className="absolute bottom-3 left-4 flex gap-4 text-[10px] text-slate-400">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Healthy</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" /> Warning</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-400" /> Critical</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500" /> Ops Center</span>
      </div>
      <div className="absolute right-4 top-3 flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[10px] font-semibold text-red-300">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-blink" /> {arcs.length} live attack vectors
      </div>
    </div>
  );
}
