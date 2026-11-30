"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { crystals, interactables, realms } from "@/data/world";
import { profile } from "@/data/portfolio";
import { useGame } from "@/store/useGame";
import PanelHost from "@/components/hud/PanelHost";

/** 2D Nexora: every realm, landmark, activity and crystal without WebGL. Keyboard and screen-reader friendly. */
export default function Lite() {
  const openPanel = useGame((s) => s.openPanel);
  const found = useGame((s) => s.crystals);
  const collect = useGame((s) => s.collectCrystal);
  const [showCrystal, setShowCrystal] = useState<string | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.code === "Escape") openPanel(null); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [openPanel]);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#0b1640,#02030a_60%)] pb-20">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6">
        <div>
          <div className="font-display text-2xl tracking-[0.3em] text-cyan-100">NEXORA</div>
          <div className="text-xs text-slate-400">2D edition · {profile.name}</div>
        </div>
        <nav className="flex flex-wrap gap-2 text-sm">
          <Link className="btn-ghost" href="/">3D world</Link>
          <Link className="btn-primary" href="/recruiter">Recruiter Mode</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5">
        <p className="max-w-3xl text-slate-300">The same world in two dimensions. Each region stands for a part of real software engineering. Open any landmark to read or try the activity.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {realms.map((r) => (
            <section key={r.id} aria-labelledby={`h-${r.id}`} className="rounded-2xl border p-5" style={{ borderColor: `${r.color}44`, background: `linear-gradient(160deg, ${r.color}18, transparent 60%)` }}>
              <h2 id={`h-${r.id}`} className="font-display text-xl" style={{ color: r.accent }}>{r.name}</h2>
              <div className="text-xs text-slate-400">{r.subtitle}</div>
              <p className="mt-2 text-sm text-slate-300">{r.lore}</p>
              <ul className="mt-4 space-y-2">
                {interactables.filter((i) => i.realm === r.id).map((i) => (
                  <li key={i.id}><button onClick={() => openPanel(i.panel)} className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-left text-sm hover:border-white/40">◈ {i.label}</button></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <section className="mt-10" aria-labelledby="crystals-h">
          <h2 id="crystals-h" className="font-display text-xl text-cyan-100">Memory Crystals <span className="text-sm text-slate-400">{found.length}/10</span></h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {crystals.map((c) => (
              <button key={c.id} onClick={() => { collect(c.id, c.title); setShowCrystal(showCrystal === c.id ? null : c.id); }} aria-expanded={showCrystal === c.id}
                className={`rounded-lg border p-3 text-left text-sm ${found.includes(c.id) ? "border-cyan-300/40 text-cyan-100" : "border-white/10 text-slate-400"}`}>
                ◆ {c.title}
              </button>
            ))}
          </div>
          {showCrystal && (() => { const c = crystals.find((x) => x.id === showCrystal)!; return (
            <div className="mt-3 rounded-xl border border-cyan-300/30 bg-black/40 p-4 text-sm" role="region" aria-live="polite">
              <p className="italic text-slate-400">{c.fiction}</p><p className="mt-2">{c.real}</p>
            </div>); })()}
        </section>
      </main>
      <PanelHost />
    </div>
  );
}
