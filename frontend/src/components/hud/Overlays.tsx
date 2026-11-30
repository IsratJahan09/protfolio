"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { badges, useGame } from "@/store/useGame";
import { bridges, crystals, interactables, realmById, realms } from "@/data/world";
import { setSound } from "@/lib/audio";

function Modal({ open, onClose, label, children, wide = false }: { open: boolean; onClose: () => void; label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.97, opacity: 0 }}
            className={`glass scrollbar-thin max-h-[92vh] w-full overflow-y-auto rounded-2xl p-5 sm:p-6 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ───────────── World Map (M) ───────────── */
export function MapOverlay() {
  const open = useGame((s) => s.mapOpen);
  const setMap = useGame((s) => s.setMap);
  const pos = useGame((s) => s.playerPos);
  const visited = useGame((s) => s.visited);
  const found = useGame((s) => s.crystals);
  const teleportTo = useGame((s) => s.teleportTo);
  const S = 1.3, C = 115; // scale + centre offset for a 230×230 viewBox
  const tx = (x: number) => C + x * S, tz = (z: number) => C + z * S;
  return (
    <Modal open={open} onClose={() => setMap(false)} label="World map" wide>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-2xl">Map of Nexora</h3>
        <button className="btn-ghost !px-3" onClick={() => setMap(false)} aria-label="Close map">✕</button>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_220px]">
        <svg viewBox="0 0 230 230" className="w-full rounded-xl bg-[radial-gradient(circle,#0b1640,#02030a)]" role="img" aria-label="Map showing the six regions and your position">
          {bridges.map((b) => <line key={b.id} x1={tx(b.from[0])} y1={tz(b.from[1])} x2={tx(b.to[0])} y2={tz(b.to[1])} stroke="#1e3a8a" strokeWidth={b.width * S * 0.6} strokeLinecap="round" />)}
          {realms.map((r) => (
            <g key={r.id} className="cursor-pointer" onClick={() => teleportTo(r.center[0], r.center[1])}>
              <circle cx={tx(r.center[0])} cy={tz(r.center[1])} r={r.radius * S} fill={`${r.color}22`} stroke={r.color} strokeWidth={visited.includes(r.id) ? 1.5 : 0.6} strokeDasharray={visited.includes(r.id) ? "" : "2 2"} />
              <text x={tx(r.center[0])} y={tz(r.center[1]) + 2} textAnchor="middle" fontSize="6.5" fill={r.accent} fontFamily="Unbounded Variable">{r.name}</text>
            </g>
          ))}
          {interactables.map((i) => {
            const c = realmById[i.realm].center;
            return <circle key={i.id} cx={tx(c[0] + i.offset[0])} cy={tz(c[1] + i.offset[1])} r={1.3} fill="#fff" opacity={0.7} />;
          })}
          {crystals.filter((c) => found.includes(c.id)).map((c) => <rect key={c.id} x={tx(c.pos[0]) - 1.5} y={tz(c.pos[1]) - 1.5} width={3} height={3} fill="#22d3ee" transform={`rotate(45 ${tx(c.pos[0])} ${tz(c.pos[1])})`} />)}
          <circle cx={tx(pos[0])} cy={tz(pos[1])} r={3.2} fill="#67e8f9" stroke="#fff" strokeWidth={1}>
            <animate attributeName="r" values="2.6;3.8;2.6" dur="1.6s" repeatCount="indefinite" />
          </circle>
        </svg>
        <div className="space-y-2">
          <div className="label-sm">Fast travel</div>
          {realms.map((r) => (
            <button key={r.id} onClick={() => teleportTo(r.center[0], r.center[1])} className="flex w-full items-center justify-between rounded-lg border border-white/10 px-3 py-2 text-left text-sm hover:border-cyan-300">
              <span><span style={{ color: r.color }}>●</span> {r.name}</span>
              <span className="text-[10px] text-slate-400">{visited.includes(r.id) ? "visited" : "new"}</span>
            </button>
          ))}
          <p className="pt-1 text-xs text-slate-400">White dots are landmarks you can interact with. Found crystals appear as cyan diamonds.</p>
        </div>
      </div>
    </Modal>
  );
}

/* ───────────── Journal (J) ───────────── */
export function Journal() {
  const s = useGame();
  return (
    <Modal open={s.journalOpen} onClose={() => s.setJournal(false)} label="Exploration journal" wide>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-2xl">Exploration Journal</h3>
        <button className="btn-ghost !px-3" onClick={() => s.setJournal(false)} aria-label="Close journal">✕</button>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-white/5 p-2"><div className="font-display text-xl text-cyan-200">{s.visited.length}/6</div><div className="text-[11px] text-slate-400">regions</div></div>
        <div className="rounded-lg bg-white/5 p-2"><div className="font-display text-xl text-cyan-200">{s.crystals.length}/10</div><div className="text-[11px] text-slate-400">crystals</div></div>
        <div className="rounded-lg bg-white/5 p-2"><div className="font-display text-xl text-cyan-200">{badges.filter((b) => b.earned(s)).length}/{badges.length}</div><div className="text-[11px] text-slate-400">badges</div></div>
      </div>
      <div className="label-sm">Badges</div>
      <div className="mt-1 grid gap-2 sm:grid-cols-3">
        {badges.map((b) => {
          const e = b.earned(s);
          return (
            <div key={b.id} className={`rounded-lg border p-2 text-xs ${e ? "border-cyan-300/50 bg-cyan-300/10" : "border-white/10 opacity-50"}`}>
              <div className="font-semibold">{e ? "✦" : "○"} {b.name}</div><div className="text-slate-400">{b.desc}</div>
            </div>
          );
        })}
      </div>
      <div className="label-sm mt-4">Memory Crystals</div>
      <ul className="mt-1 space-y-2">
        {crystals.map((c) => {
          const f = s.crystals.includes(c.id);
          return (
            <li key={c.id} className={`rounded-lg border p-3 text-sm ${f ? "border-cyan-300/30" : "border-white/5"}`}>
              {f ? (
                <><div className="font-semibold text-cyan-100">◆ {c.title}</div><p className="text-slate-400"><i>{c.fiction}</i></p><p className="mt-1 text-slate-200">{c.real}</p></>
              ) : <span className="text-slate-500">◇ Undiscovered crystal. Ask NYRA for a hint.</span>}
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}

/* ───────────── Crystal reveal ───────────── */
export function CrystalCard() {
  const id = useGame((s) => s.crystalView);
  const close = useGame((s) => s.setCrystalView);
  const c = crystals.find((x) => x.id === id);
  return (
    <Modal open={!!c} onClose={() => close(null)} label="Memory crystal">
      {c && (
        <div className="space-y-3">
          <div className="label-sm">Memory Crystal recovered</div>
          <h3 className="font-display text-2xl text-cyan-100">◆ {c.title}</h3>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3"><div className="label-sm !text-fuchsia-300">Nexoran science (fiction)</div><p className="mt-1 text-sm italic text-slate-300">{c.fiction}</p></div>
          <div className="rounded-lg border border-cyan-300/30 bg-cyan-300/5 p-3"><div className="label-sm">Real-world concept</div><p className="mt-1 text-sm">{c.real}</p></div>
          <button className="btn-primary" onClick={() => close(null)} autoFocus>Continue exploring</button>
        </div>
      )}
    </Modal>
  );
}

/* ───────────── Pause / settings (Esc) ───────────── */
export function PauseMenu() {
  const s = useGame();
  const Toggle = ({ k, label, desc }: { k: "sound" | "reducedMotion" | "nyraEnabled" | "invertY"; label: string; desc: string }) => (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-white/10 p-3">
      <span><span className="block text-sm">{label}</span><span className="block text-xs text-slate-400">{desc}</span></span>
      <input type="checkbox" className="h-5 w-5 accent-cyan-300" checked={s[k]} onChange={(e) => { s.setSetting(k, e.target.checked); if (k === "sound") setSound(e.target.checked); }} />
    </label>
  );
  return (
    <Modal open={s.paused} onClose={() => s.setPaused(false)} label="Paused: settings">
      <h3 className="mb-4 font-display text-2xl">Paused</h3>
      <div className="space-y-2">
        <Toggle k="sound" label="Ambient sound" desc="Procedural soundscape, generated live" />
        <Toggle k="reducedMotion" label="Reduced motion" desc="Disables camera swoops and bobbing" />
        <Toggle k="nyraEnabled" label="NYRA companion" desc="Show the guide orb and chat button" />
        <Toggle k="invertY" label="Invert vertical look" desc="Drag up to look down" />
        <div className="flex items-center justify-between rounded-lg border border-white/10 p-3">
          <span><span className="block text-sm">Graphics quality</span><span className="block text-xs text-slate-400">Low turns off bloom and reduces particles</span></span>
          <div className="flex gap-1">
            {(["high", "low"] as const).map((q) => <button key={q} aria-pressed={s.quality === q} onClick={() => s.setSetting("quality", q)} className={`rounded-full border px-3 py-1 text-xs capitalize ${s.quality === q ? "border-cyan-300 text-cyan-200" : "border-white/15"}`}>{q}</button>)}
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={() => s.setPaused(false)} autoFocus>Resume</button>
        <Link className="btn-ghost" href="/recruiter">Recruiter Mode</Link>
        <Link className="btn-ghost" href="/lite">2D mode</Link>
        <button className="btn-ghost !text-rose-300" onClick={() => { if (confirm("Reset all discoveries, badges and scores?")) s.resetProgress(); }}>Reset progress</button>
      </div>
    </Modal>
  );
}
