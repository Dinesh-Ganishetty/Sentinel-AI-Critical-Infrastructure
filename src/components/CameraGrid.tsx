// ---------- Realistic CCTV Camera Grid ----------
// Authentic surveillance camera UI with live overlays, timestamps,
// recording indicators, scanline effects, and fullscreen view.

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Maximize2, X, Radio, Circle, Volume2, Video, Shield,
  AlertTriangle, ZoomIn, ZoomOut, RotateCw,
} from "lucide-react";
import { useStore } from "../lib/store";
import { CameraMotion } from "./CameraMotion";

interface Camera {
  id: string;
  name: string;
  location: string;
  image: string;
  infraType: string;
  infraId: string;
  status: "Normal" | "Alert";
  resolution: "1080p" | "4K";
  fps: number;
}

// Proper interior camera image per infrastructure type
const cameraImages: Record<string, string> = {
  "Data Center": "/cam-datacenter.jpg",
  Hospital: "/cam-hospital.jpg",
  "Power Plant": "/cam-powerplant.jpg",
  Airport: "/cam-airport.jpg",
  Factory: "/cam-factory.jpg",
  Bank: "/cam-bank.jpg",
  "Water Supply": "/cam-water.jpg",
};

// Perimeter / outdoor camera zones — shared across all sites
const perimeterZones = [
  { key: "parking", label: "Parking Lot", image: "/cam-parking.jpg" },
  { key: "perimeter", label: "Perimeter Fence", image: "/cam-perimeter.jpg" },
];

export function useCameras(): Camera[] {
  const store = useStore();
  const cams: Camera[] = [];
  let n = 1;

  // Two interior + one perimeter per site — like real multi-cam SOC layouts
  store.infrastructures.forEach((i, idx) => {
    const interior = cameraImages[i.type] ?? "/cam-datacenter.jpg";
    cams.push({
      id: `CAM-${String(n++).padStart(3, "0")}`,
      name: `${i.type} · Interior`,
      location: `${i.name} · ${i.location}`,
      image: interior,
      infraType: i.type,
      infraId: i.id,
      status: i.status === "Critical" ? "Alert" : "Normal",
      resolution: idx % 3 === 0 ? "4K" : "1080p",
      fps: 30,
    });
    // add a perimeter cam for every other site
    if (idx % 2 === 0) {
      const zone = perimeterZones[idx % perimeterZones.length];
      cams.push({
        id: `CAM-${String(n++).padStart(3, "0")}`,
        name: `${i.type} · ${zone.label}`,
        location: `${i.name} · ${i.location}`,
        image: zone.image,
        infraType: i.type,
        infraId: i.id,
        status: i.status === "Critical" ? "Alert" : "Normal",
        resolution: idx % 4 === 0 ? "4K" : "1080p",
        fps: 25,
      });
    }
  });

  return cams;
}

/* ---------- Single camera feed with overlays ---------- */
function CameraFeed({ camera, onExpand }: { camera: Camera; onExpand: () => void }) {
  const [time, setTime] = useState(new Date());
  const [recording] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const dateStr = time.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
  const timeStr = time.toLocaleTimeString("en-GB", { hour12: false });

  return (
    <div className="group relative overflow-hidden rounded-lg border border-slate-700/50 bg-black transition-all hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/20">
      {/* Camera image */}
      <div className="relative aspect-video overflow-hidden">
        {/* slow PTZ pan/zoom drift so the scene reads as live */}
        <motion.img
          src={camera.image}
          alt={camera.name}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ scale: 1.12 }}
          animate={{ x: ["-1.5%", "1.5%", "-1%", "-1.5%"], y: ["1%", "-1%", "1.2%", "1%"], scale: [1.12, 1.16, 1.12] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* live motion: figures, tracking box, glitch, grain */}
        <CameraMotion compact alert={camera.status === "Alert"} />

        {/* Scanline effect */}
        <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 3px)" }} />

        {/* Vignette */}
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)" }} />

        {/* Top overlay - camera ID + status */}
        <div className="absolute left-0 right-0 top-0 flex items-start justify-between p-2 text-[10px] font-mono text-white">
          <div className="flex items-center gap-1.5 rounded bg-black/60 px-1.5 py-0.5 backdrop-blur">
            <span className="font-semibold">{camera.id}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-300">{camera.resolution}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-300">{camera.fps}fps</span>
          </div>
          <div className="flex items-center gap-1">
            {camera.status === "Alert" && (
              <div className="flex items-center gap-1 rounded bg-red-600/80 px-1.5 py-0.5 font-bold">
                <AlertTriangle className="h-2.5 w-2.5" /> ALERT
              </div>
            )}
            {recording && (
              <div className="flex items-center gap-1 rounded bg-red-600/80 px-1.5 py-0.5 font-bold">
                <Circle className="h-1.5 w-1.5 fill-white animate-blink" /> REC
              </div>
            )}
          </div>
        </div>

        {/* live MOTION detected badge — pulses in/out as subjects move */}
        <motion.div
          className="absolute left-2 top-8 flex items-center gap-1 rounded bg-emerald-500/85 px-1.5 py-0.5 font-mono text-[9px] font-bold text-black"
          animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.9, 0.9, 1, 1, 0.9] }}
          transition={{ duration: 4, repeat: Infinity, times: [0, 0.3, 0.36, 0.72, 0.82] }}
        >
          <span className="h-1 w-1 rounded-full bg-black" /> MOTION
        </motion.div>

        {/* Bottom overlay - location + timestamp */}
        <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-2 font-mono text-[10px] text-white">
          <div className="rounded bg-black/60 px-1.5 py-0.5 backdrop-blur">
            <div className="font-semibold">{camera.name}</div>
            <div className="text-slate-300">{camera.location}</div>
          </div>
          <div className="rounded bg-black/60 px-1.5 py-0.5 text-right backdrop-blur">
            <div className="font-semibold">{dateStr}</div>
            <div className="font-bold">{timeStr}</div>
          </div>
        </div>

        {/* Corner brackets (typical CCTV) */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <g stroke="rgba(34,197,94,0.8)" strokeWidth="0.4" fill="none">
            <path d="M 5 12 L 5 5 L 12 5" />
            <path d="M 88 5 L 95 5 L 95 12" />
            <path d="M 5 88 L 5 95 L 12 95" />
            <path d="M 88 95 L 95 95 L 95 88" />
          </g>
          {/* Center crosshair */}
          <g stroke="rgba(34,197,94,0.5)" strokeWidth="0.2">
            <line x1="48" y1="50" x2="52" y2="50" />
            <line x1="50" y1="48" x2="50" y2="52" />
          </g>
        </svg>

        {/* Hover controls */}
        <div className="absolute right-2 top-10 flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button onClick={onExpand} className="grid h-7 w-7 place-items-center rounded bg-black/70 text-white backdrop-blur hover:bg-blue-600"><Maximize2 className="h-3.5 w-3.5" /></button>
          <button className="grid h-7 w-7 place-items-center rounded bg-black/70 text-white backdrop-blur hover:bg-blue-600"><ZoomIn className="h-3.5 w-3.5" /></button>
          <button className="grid h-7 w-7 place-items-center rounded bg-black/70 text-white backdrop-blur hover:bg-blue-600"><ZoomOut className="h-3.5 w-3.5" /></button>
          <button className="grid h-7 w-7 place-items-center rounded bg-black/70 text-white backdrop-blur hover:bg-blue-600"><RotateCw className="h-3.5 w-3.5" /></button>
        </div>

      </div>
    </div>
  );
}

/* ---------- Fullscreen camera view ---------- */
function FullscreenCamera({ camera, onClose }: { camera: Camera | null; onClose: () => void }) {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <AnimatePresence>
      {camera && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[190] flex flex-col bg-black"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-5 py-3">
            <div className="flex items-center gap-4">
              <Video className="h-5 w-5 text-blue-400" />
              <div>
                <p className="text-sm font-semibold text-white">{camera.id} · {camera.name}</p>
                <p className="text-xs text-slate-400">{camera.location}</p>
              </div>
              <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">● LIVE</span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-xs text-slate-300">{camera.resolution} · {camera.fps}fps</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-slate-400">{time.toLocaleString()}</span>
              <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-700 text-slate-400 hover:bg-white/5 hover:text-white"><X className="h-4 w-4" /></button>
            </div>
          </div>

          {/* Video area */}
          <div className="relative flex-1 overflow-hidden">
            <motion.img
              src={camera.image}
              alt={camera.name}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ scale: 1.08 }}
              animate={{ x: ["-1%", "1%", "-0.6%", "-1%"], y: ["0.6%", "-0.6%", "0.8%", "0.6%"], scale: [1.08, 1.11, 1.08] }}
              transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
            />
            <CameraMotion alert={camera.status === "Alert"} />
            <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 3px)" }} />
            <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)" }} />

            {/* Corner brackets - larger for fullscreen */}
            <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <g stroke="rgba(34,197,94,0.9)" strokeWidth="0.2" fill="none">
                <path d="M 3 8 L 3 3 L 8 3" />
                <path d="M 92 3 L 97 3 L 97 8" />
                <path d="M 3 92 L 3 97 L 8 97" />
                <path d="M 92 97 L 97 97 L 97 92" />
              </g>
              <g stroke="rgba(34,197,94,0.4)" strokeWidth="0.1">
                <line x1="48" y1="50" x2="52" y2="50" />
                <line x1="50" y1="48" x2="50" y2="52" />
                <circle cx="50" cy="50" r="3" fill="none" />
              </g>
            </svg>

            {/* Status overlay bottom-left */}
            <div className="absolute bottom-4 left-4 rounded bg-black/70 p-3 font-mono text-xs text-white backdrop-blur">
              <div className="flex items-center gap-2"><Shield className="h-3.5 w-3.5 text-emerald-400" /><span>AI Monitor: Active</span></div>
              <div className="mt-1 flex items-center gap-2"><Radio className="h-3.5 w-3.5 text-blue-400 animate-blink" /><span>Streaming · {camera.resolution}</span></div>
              <div className="mt-1 flex items-center gap-2"><Volume2 className="h-3.5 w-3.5 text-slate-400" /><span className="text-slate-400">Audio: Muted</span></div>
            </div>

            {/* Alert indicator if any */}
            {camera.status === "Alert" && (
              <div className="absolute right-4 top-4 flex items-center gap-2 rounded bg-red-600 px-3 py-2 font-bold text-white">
                <AlertTriangle className="h-4 w-4" /> ANOMALY DETECTED
              </div>
            )}
          </div>

          {/* Bottom controls */}
          <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950 px-5 py-3">
            <div className="flex gap-2">
              {["PTZ", "Zoom", "Snapshot", "Record", "Playback", "AI Analysis"].map((btn) => (
                <button key={btn} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white">{btn}</button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Sentinel Vision™</span>
              <span>·</span>
              <span>Secure stream · AES-256</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Camera Grid component ---------- */
export function CameraGrid({ limit = 8, columns = 4 }: { limit?: number; columns?: 3 | 4 }) {
  const cameras = useCameras().slice(0, limit);
  const [expanded, setExpanded] = useState<Camera | null>(null);
  const colClass = columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
  return (
    <div className="space-y-4">
      <div className={`grid gap-3 ${colClass}`}>
        {cameras.map((c) => (
          <CameraFeed key={c.id} camera={c} onExpand={() => setExpanded(c)} />
        ))}
      </div>
      <FullscreenCamera camera={expanded} onClose={() => setExpanded(null)} />
    </div>
  );
}

/* ---------- Camera count badge ---------- */
export function CameraCountBadge() {
  const cameras = useCameras();
  const alertCount = cameras.filter((c) => c.status === "Alert").length;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-xs font-semibold text-blue-300">
      <Video className="h-3 w-3" /> {cameras.length} cameras
      {alertCount > 0 && <><span>·</span><span className="text-red-400">{alertCount} alert</span></>}
    </span>
  );
}
