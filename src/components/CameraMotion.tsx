// ---------- Live camera motion layer ----------
// Turns a static frame into a convincing "live feed": a slow PTZ camera
// drift on the image, walking figure silhouettes, an AI tracking box that
// follows a subject, a rolling refresh bar, flicker + film grain.

import { motion } from "framer-motion";
import { useMemo } from "react";

// A single drifting person silhouette (dark blob that walks across frame)
function Walker({ delay, dur, top, scale, dir }: { delay: number; dur: number; top: string; scale: number; dir: 1 | -1 }) {
  const from = dir === 1 ? "-12%" : "108%";
  const to = dir === 1 ? "108%" : "-12%";
  return (
    <motion.div
      className="absolute"
      style={{ top }}
      initial={{ left: from }}
      animate={{ left: [from, to] }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: "linear", repeatDelay: dur * 0.35 }}
    >
      <motion.div
        style={{ scale }}
        animate={{ y: [0, -2.2, 0] }}
        transition={{ duration: 0.28, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* head + body silhouette */}
        <div className="relative">
          <div className="mx-auto h-2.5 w-2.5 rounded-full bg-black/55" />
          <div className="mx-auto -mt-0.5 h-6 w-3 rounded-t-full bg-black/50" style={{ filter: "blur(0.4px)" }} />
          {/* legs stride */}
          <motion.div className="absolute bottom-0 left-1/2 h-3 w-[2px] -translate-x-[3px] bg-black/45" style={{ transformOrigin: "top" }} animate={{ rotate: [16, -16, 16] }} transition={{ duration: 0.28, repeat: Infinity }} />
          <motion.div className="absolute bottom-0 left-1/2 h-3 w-[2px] translate-x-[1px] bg-black/45" style={{ transformOrigin: "top" }} animate={{ rotate: [-16, 16, -16] }} transition={{ duration: 0.28, repeat: Infinity }} />
        </div>
      </motion.div>
    </motion.div>
  );
}

// AI detection box that tracks a moving point around the frame
function TrackingBox({ compact }: { compact?: boolean }) {
  return (
    <motion.div
      className="absolute"
      animate={{
        left: ["18%", "62%", "44%", "70%", "30%", "18%"],
        top: ["46%", "40%", "58%", "48%", "52%", "46%"],
      }}
      transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="relative" style={{ width: compact ? 34 : 70, height: compact ? 46 : 96 }}>
        <div className="absolute inset-0 border border-emerald-400/80" style={{ boxShadow: "0 0 6px rgba(34,197,94,0.5)" }} />
        {/* corner ticks */}
        {["-top-px -left-px", "-top-px -right-px", "-bottom-px -left-px", "-bottom-px -right-px"].map((c, i) => (
          <span key={i} className={`absolute ${c} h-1.5 w-1.5 border-emerald-300 ${i < 2 ? "border-t-2" : "border-b-2"} ${i % 2 === 0 ? "border-l-2" : "border-r-2"}`} />
        ))}
        {!compact && (
          <span className="absolute -top-4 left-0 whitespace-nowrap bg-emerald-500/90 px-1 font-mono text-[8px] font-bold text-black">
            PERSON 98%
          </span>
        )}
      </div>
    </motion.div>
  );
}

export function CameraMotion({ compact = false, alert = false }: { compact?: boolean; alert?: boolean }) {
  // stable random-ish walkers per mount
  const walkers = useMemo(
    () => [
      { delay: 0, dur: 5.5, top: "58%", scale: compact ? 0.7 : 1, dir: 1 as const },
      { delay: 1.6, dur: 7, top: "64%", scale: compact ? 0.55 : 0.8, dir: -1 as const },
      { delay: 3, dur: 8.5, top: "70%", scale: compact ? 0.85 : 1.2, dir: 1 as const },
      { delay: 4.4, dur: 6, top: "54%", scale: compact ? 0.5 : 0.7, dir: -1 as const },
    ],
    [compact]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* subtle live flicker / exposure breathing on the whole frame */}
      <motion.div
        className="absolute inset-0 bg-white"
        animate={{ opacity: [0, 0.04, 0, 0.02, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* walking figures */}
      {walkers.map((w, i) => <Walker key={i} {...w} />)}

      {/* AI tracking box following a subject */}
      <TrackingBox compact={compact} />

      {/* rolling refresh / sync bar sweeping down (interlace tear) */}
      <motion.div
        className="absolute inset-x-0 h-8"
        style={{ background: "linear-gradient(to bottom, transparent, rgba(255,255,255,0.06), transparent)" }}
        animate={{ top: ["-10%", "110%"] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
      />

      {/* occasional heavy glitch band */}
      <motion.div
        className="absolute inset-x-0 h-1.5 bg-white/10 mix-blend-overlay"
        animate={{ top: ["30%", "30%", "72%", "72%", "45%"], opacity: [0, 0, 0.6, 0, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, times: [0, 0.4, 0.42, 0.46, 1] }}
      />

      {/* animated film grain */}
      <motion.div
        className="absolute inset-0 opacity-[0.10] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          backgroundSize: compact ? "160px" : "220px",
        }}
        animate={{ backgroundPositionX: ["0px", "40px", "12px"], backgroundPositionY: ["0px", "22px", "48px"] }}
        transition={{ duration: 0.18, repeat: Infinity, ease: "linear" }}
      />

      {/* alert red wash pulse */}
      {alert && (
        <motion.div
          className="absolute inset-0"
          style={{ boxShadow: "inset 0 0 40px rgba(239,68,68,0.6)" }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
      )}
    </div>
  );
}
