"use client";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { useGame } from "@/store/useGame";
import { input } from "@/lib/input";
import { setSound } from "@/lib/audio";
import Landing from "./landing/Landing";
import HUD, { interact } from "./hud/HUD";
import PanelHost from "./hud/PanelHost";
import { CrystalCard, Journal, MapOverlay, PauseMenu } from "./hud/Overlays";

const loadWorld = () => import("./world/World");
const World = dynamic(loadWorld, { ssr: false, loading: () => <div className="fixed inset-0 grid place-items-center text-sm text-slate-400">Materializing Nexora…</div> });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

export default function Experience() {
  const phase = useGame((s) => s.phase);
  const setPhase = useGame((s) => s.setPhase);
  const [env, setEnv] = useState<{ webgl: boolean; touch: boolean } | null>(null);

  useEffect(() => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    setEnv({ webgl: hasWebGL(), touch });
    const first = !localStorage.getItem("nexora-progress-v1");
    if (first) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) useGame.getState().setSetting("reducedMotion", true);
      const weak = (navigator.hardwareConcurrency ?? 8) <= 4 || touch;
      if (weak) useGame.getState().setSetting("quality", "low");
    }
  }, []);

  const enter = useCallback((skip: boolean) => {
    const g = useGame.getState();
    if (g.sound) setSound(true);
    if (skip || g.reducedMotion) { setPhase("world"); return; }
    setPhase("entering");
    setTimeout(() => setPhase("world"), 1800);
  }, [setPhase]);

  // keyboard
  useEffect(() => {
    if (phase !== "world") return;
    const typing = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
    };
    const down = (e: KeyboardEvent) => {
      const g = useGame.getState();
      if (e.code === "Escape") {
        if (g.crystalView) g.setCrystalView(null);
        else if (g.panel) g.openPanel(null);
        else if (g.mapOpen) g.setMap(false);
        else if (g.journalOpen) g.setJournal(false);
        else if (g.nyraOpen) g.setNyra(false);
        else g.setPaused(!g.paused);
        return;
      }
      if (typing(e)) return;
      const overlay = g.panel || g.paused || g.crystalView;
      if (e.code === "KeyM" && !overlay) { g.setMap(!g.mapOpen); return; }
      if (e.code === "KeyJ" && !overlay) { g.setJournal(!g.journalOpen); return; }
      if (e.code === "KeyN" && !overlay && g.nyraEnabled) { g.setNyra(!g.nyraOpen); return; }
      if (overlay || g.mapOpen || g.journalOpen) return;
      if (e.code === "KeyE") { interact(); return; }
      if (e.code === "Space") { input.jump = true; e.preventDefault(); return; }
      if (e.code.startsWith("Arrow")) e.preventDefault();
      input.keys.add(e.code);
    };
    const up = (e: KeyboardEvent) => input.keys.delete(e.code);
    const blur = () => input.keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
  }, [phase]);

  // stop movement when any overlay opens
  useEffect(() => useGame.subscribe((s, p) => {
    if ((s.panel && !p.panel) || (s.paused && !p.paused) || (s.mapOpen && !p.mapOpen)) input.keys.clear();
  }), []);

  if (!env) return <div className="fixed inset-0 bg-void" />;

  if (phase !== "world") return <Landing webgl={env.webgl} onEnter={enter} prefetchWorld={loadWorld} />;

  return (
    <div className="fixed inset-0 bg-void">
      <World />
      <motion.div className="pointer-events-none fixed inset-0 z-50 bg-cyan-100" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.2 }} />
      <HUD touch={env.touch} />
      <PanelHost />
      <MapOverlay />
      <Journal />
      <PauseMenu />
      <CrystalCard />
    </div>
  );
}
