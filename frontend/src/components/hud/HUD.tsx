"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { badges, useGame } from "@/store/useGame";
import { realmById } from "@/data/world";
import { input } from "@/lib/input";
import { chime, setSound } from "@/lib/audio";
import { crystals } from "@/data/world";
import Joystick from "./Joystick";
import Nyra from "./Nyra";

export function interact() {
  const g = useGame.getState();
  const n = g.nearby;
  if (!n || g.panel || g.paused) return;
  if (n.crystal) {
    const c = crystals.find((x) => x.id === n.crystal)!;
    g.collectCrystal(c.id, c.title);
    g.setCrystalView(c.id);
    chime(1318);
  } else if (n.panel) {
    g.openPanel(n.panel);
    chime(660);
  }
}

export default function HUD({ touch }: { touch: boolean }) {
  const s = useGame();
  const realm = s.currentRealm ? realmById[s.currentRealm] : null;
  const [hint, setHint] = useState(true);
  const earned = badges.filter((b) => b.earned(s)).length;

  useEffect(() => { const t = setTimeout(() => setHint(false), 14000); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!s.toast) return;
    const k = s.toast.key;
    const t = setTimeout(() => { if (useGame.getState().toast?.key === k) useGame.setState({ toast: null }); }, 3200);
    return () => clearTimeout(t);
  }, [s.toast]);

  const iconBtn = "pointer-events-auto rounded-full border border-white/15 bg-slate-950/60 px-3 py-2 text-xs backdrop-blur hover:border-cyan-300/60";

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* top-left: realm + progress */}
      <div className="absolute left-3 top-16 sm:left-5 sm:top-5">
        <div className="font-display text-[10px] tracking-[0.35em] text-cyan-300/80">NEXORA</div>
        <div className="font-display text-base sm:text-lg" style={{ color: realm?.accent ?? "#e2e8f0" }}>{realm?.name ?? "Between realms"}</div>
        <div className="mt-1 flex gap-3 font-mono text-[11px] text-slate-400">
          <span title="Regions visited">⬡ {s.visited.length}/6</span><span title="Crystals found">◆ {s.crystals.length}/10</span><span title="Badges">✦ {earned}/{badges.length}</span>
        </div>
      </div>

      {/* top-right: mode switch + tools */}
      <nav className="absolute right-3 top-3 flex flex-wrap justify-end gap-2 sm:right-5 sm:top-5" aria-label="World controls">
        <div className="pointer-events-auto flex overflow-hidden rounded-full border border-white/15 bg-slate-950/60 text-[11px] font-semibold tracking-wider backdrop-blur">
          <span className="hidden bg-cyan-300 px-3 py-2 text-slate-950 sm:inline">EXPLORE</span>
          <Link href="/recruiter" className="px-3 py-2 hover:bg-white/10">RECRUITER<span className="hidden sm:inline"> MODE</span></Link>
        </div>
        <button className={iconBtn} onClick={() => s.setMap(true)} aria-label="Open map (M)">🗺 <span className="hidden sm:inline">Map</span> <span className="kbd hidden sm:inline">M</span></button>
        <button className={iconBtn} onClick={() => s.setJournal(true)} aria-label="Open journal (J)">📖 <span className="hidden sm:inline">Journal</span></button>
        <button className={iconBtn} onClick={() => { s.setSetting("sound", !s.sound); setSound(!s.sound); }} aria-label={s.sound ? "Mute sound" : "Turn sound on"} aria-pressed={s.sound}>{s.sound ? "🔊" : "🔇"}</button>
        <button className={iconBtn} onClick={() => s.setPaused(true)} aria-label="Pause and settings (Esc)">⚙</button>
      </nav>

      {/* toast */}
      <AnimatePresence>
        {s.toast && (
          <motion.div key={s.toast.key} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute left-1/2 top-20 -translate-x-1/2 text-center" role="status">
            <div className="font-display text-xl tracking-[0.2em] text-white drop-shadow-[0_0_12px_#22d3ee] sm:text-3xl">{s.toast.text}</div>
            {s.toast.sub && <div className="mt-1 text-sm text-cyan-200">{s.toast.sub}</div>}
          </motion.div>
        )}
      </AnimatePresence>

      {/* interaction prompt */}
      <AnimatePresence>
        {s.nearby && !s.panel && (
          <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            onClick={interact}
            className="pointer-events-auto absolute bottom-32 left-1/2 -translate-x-1/2 rounded-full border border-cyan-300/50 bg-slate-950/80 px-5 py-2.5 text-sm backdrop-blur sm:bottom-10">
            <span className="kbd mr-2">E</span>{s.nearby.crystal ? "Recover " : "Inspect "}<b>{s.nearby.label}</b>
          </motion.button>
        )}
      </AnimatePresence>

      {/* first-time controls hint */}
      <AnimatePresence>
        {hint && !touch && (
          <motion.div exit={{ opacity: 0 }} className="absolute bottom-5 left-5 hidden rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs text-slate-300 backdrop-blur md:block">
            <div><span className="kbd">W A S D</span> move · <span className="kbd">Drag</span> look · <span className="kbd">Shift</span> boost · <span className="kbd">Space</span> jump</div>
            <div className="mt-1"><span className="kbd">E</span> interact · <span className="kbd">M</span> map · <span className="kbd">J</span> journal · <span className="kbd">Esc</span> pause</div>
            <div className="mt-1 text-cyan-300/80">Follow the glowing beacons. Every landmark has something to explore.</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* bottom-right: NYRA */}
      <div className={`absolute right-3 sm:right-5 ${touch ? "top-24" : "bottom-5"}`}><Nyra /></div>

      {/* mobile controls */}
      {touch && (
        <>
          <div className="absolute bottom-6 left-5"><Joystick /></div>
          <div className="absolute bottom-24 right-4 flex flex-col items-end gap-3">
            <button className="pointer-events-auto h-14 w-14 rounded-full border border-cyan-300/50 bg-cyan-300/20 text-lg font-bold backdrop-blur" aria-label="Interact" onPointerDown={interact}>E</button>
            <button className="pointer-events-auto h-12 w-12 rounded-full border border-white/20 bg-slate-900/50 text-sm backdrop-blur" aria-label="Jump" onPointerDown={() => (input.jump = true)}>⤒</button>
          </div>
        </>
      )}
    </div>
  );
}
