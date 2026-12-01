"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";
import { useGame } from "@/store/useGame";
import { setSound } from "@/lib/audio";

const LandingScene = dynamic(() => import("./LandingScene"), { ssr: false });

type Step = "scene" | "world" | "fonts";
const STEP_LABEL: Record<Step, string> = { scene: "Waking the planet", world: "Charting the archipelago", fonts: "Calibrating NYRA" };

export default function Landing({ webgl, onEnter, prefetchWorld }: { webgl: boolean; onEnter: (skip: boolean) => void; prefetchWorld: () => Promise<unknown> }) {
  const phase = useGame((s) => s.phase);
  const sound = useGame((s) => s.sound);
  const reduced = useGame((s) => s.reducedMotion);
  const quality = useGame((s) => s.quality);
  const setSetting = useGame((s) => s.setSetting);
  const [done, setDone] = useState<Set<Step>>(new Set());
  const mark = (s: Step) => setDone((d) => (d.has(s) ? d : new Set(d).add(s)));
  const progress = done.size / 3;
  const ready = progress >= 1;

  useEffect(() => {
    // Real loading milestones: the 3D world bundle and the fonts. (Scene readiness reported by the canvas.)
    prefetchWorld().then(() => mark("world"));
    document.fonts?.ready.then(() => mark("fonts"));
    if (!webgl) mark("scene");
  }, [prefetchWorld, webgl]);

  const diving = phase === "entering";
  const stagger = (i: number) => ({ initial: { opacity: 0, y: reduced ? 0 : 18 }, animate: { opacity: 1, y: 0 }, transition: { delay: reduced ? 0 : 0.4 + i * 0.35, duration: 0.9 } });

  return (
    <div className="fixed inset-0 overflow-hidden bg-void">
      {webgl && <div className="absolute inset-0"><LandingScene diving={diving} reduced={reduced} low={quality === "low"} onReady={() => mark("scene")} /></div>}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#02030aee_95%)]" />

      <AnimatePresence>
        {!diving && (
          <motion.main exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.6 }} className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
            <motion.div {...stagger(0)} className="font-mono text-[11px] uppercase tracking-[0.5em] text-cyan-300/80">Signal detected · Uncharted world</motion.div>
            <motion.h1 {...stagger(1)} className="mt-4 bg-gradient-to-b from-white via-cyan-100 to-violet-300 bg-clip-text font-display text-[16vw] font-semibold leading-none tracking-[0.12em] text-transparent drop-shadow-[0_0_40px_rgba(103,232,249,0.35)] sm:text-8xl md:text-9xl">
              NEXORA
            </motion.h1>
            <motion.p {...stagger(2)} className="mt-4 font-display text-lg tracking-[0.25em] text-cyan-100 sm:text-2xl">Beyond Everything We Know.</motion.p>
            <motion.p {...stagger(3)} className="mt-2 text-sm text-slate-300 sm:text-base">A world where knowledge becomes an adventure.</motion.p>
            <motion.div {...stagger(4)} className="mt-8">
              <div className="text-xl font-semibold sm:text-2xl">{profile.name}</div>
              <div className="mt-1 text-xs text-slate-300 sm:text-sm">{profile.title}</div>
            </motion.div>

            <motion.div {...stagger(5)} className="pointer-events-auto mt-10 flex flex-col items-center gap-4">
              {webgl ? (
                <button onClick={() => onEnter(false)} disabled={!ready}
                  className="group relative overflow-hidden rounded-full border border-cyan-200/60 bg-cyan-300/10 px-8 py-4 font-display text-sm tracking-[0.2em] sm:px-10 sm:tracking-[0.35em] text-cyan-50 shadow-[0_0_40px_-5px_#22d3ee] transition hover:bg-cyan-300 hover:text-slate-950 disabled:opacity-50 sm:text-base">
                  <span className="relative z-10">{ready ? "ENTER THE UNKNOWN" : "PREPARING…"}</span>
                </button>
              ) : (
                <div className="max-w-md rounded-xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
                  Your browser or device can't run WebGL, so the 3D world isn't available. Everything is still here in the 2D experience and Recruiter Mode.
                  <div className="mt-3 flex justify-center gap-2"><Link className="btn-primary" href="/lite">Open 2D Nexora</Link></div>
                </div>
              )}
              {/* honest loading progress */}
              {webgl && (
                <div className="w-64" aria-live="polite">
                  <div className="h-0.5 w-full overflow-hidden rounded bg-white/10"><div className="h-full bg-cyan-300 transition-all duration-500" style={{ width: `${progress * 100}%` }} /></div>
                  <div className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
                    {ready ? "World ready" : (Object.keys(STEP_LABEL) as Step[]).find((s) => !done.has(s)) ? STEP_LABEL[(Object.keys(STEP_LABEL) as Step[]).find((s) => !done.has(s))!] : ""} · {Math.round(progress * 100)}%
                  </div>
                </div>
              )}
              <div className="flex overflow-hidden rounded-full border border-white/15 bg-slate-950/50 text-[11px] font-semibold tracking-wider backdrop-blur">
                <span className="bg-white/10 px-4 py-2">EXPLORE NEXORA</span>
                <Link href="/recruiter" className="px-4 py-2 text-cyan-200 hover:bg-cyan-300 hover:text-slate-950">RECRUITER MODE →</Link>
              </div>
            </motion.div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* utility bar */}
      {!diving && (
        <div className="absolute bottom-4 left-0 right-0 z-20 flex flex-wrap items-center justify-center gap-2 px-4 text-xs">
          <button className="btn-ghost !py-1.5" onClick={() => { setSetting("sound", !sound); setSound(!sound); }} aria-pressed={sound}>{sound ? "🔊 Sound on" : "🔇 Sound off"}</button>
          <button className="btn-ghost !py-1.5" onClick={() => setSetting("reducedMotion", !reduced)} aria-pressed={reduced}>{reduced ? "✓ Reduced motion" : "Reduced motion"}</button>
          <button className="btn-ghost !py-1.5" onClick={() => setSetting("quality", quality === "high" ? "low" : "high")}>Graphics: {quality}</button>
          {webgl && <button className="btn-ghost !py-1.5" onClick={() => onEnter(true)} disabled={!done.has("world")}>Skip intro ⏭</button>}
          <Link className="btn-ghost !py-1.5" href="/lite">2D mode</Link>
          <a className="btn-ghost !py-1.5" href={profile.resumeUrl} {...(profile.resumeUrl.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : { download: true })}>⤓ CV</a>
        </div>
      )}

      {/* dive flash */}
      <AnimatePresence>
        {diving && <motion.div className="pointer-events-none absolute inset-0 z-30 bg-cyan-100" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1] }} transition={{ duration: reduced ? 0.2 : 1.7, times: [0, 0.6, 1] }} />}
      </AnimatePresence>
    </div>
  );
}
