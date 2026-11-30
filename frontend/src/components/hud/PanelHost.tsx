"use client";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useGame } from "@/store/useGame";
import type { PanelId } from "@/data/world";
import { realmById, interactables } from "@/data/world";
import * as P from "@/components/portfolio/Panels";

const Loading = () => <div className="py-10 text-center text-sm text-slate-400">Materializing…</div>;
const InterfaceStudio = dynamic(() => import("@/components/activities/InterfaceStudio"), { loading: Loading });
const RequestTracer = dynamic(() => import("@/components/activities/RequestTracer"), { loading: Loading });
const AIExperiment = dynamic(() => import("@/components/activities/AIExperiment"), { loading: Loading });
const RagExplorer = dynamic(() => import("@/components/activities/RagExplorer"), { loading: Loading });
const LogicChallenge = dynamic(() => import("@/components/activities/LogicChallenge"), { loading: Loading });

const TITLES: Record<PanelId, { title: string; kicker: string }> = {
  welcome: { title: "How Nexora Works", kicker: "Welcome Stone" },
  logic: { title: "Logic Challenge", kicker: "Activity · Nexus Plaza" },
  about: { title: "About Israt", kicker: "Origin Spire" },
  education: { title: "Education", kicker: "Origin Spire · Hall of Learning" },
  timeline: { title: "The Journey", kicker: "Origin Spire · Ring of Time" },
  studio: { title: "Build Your Interface", kicker: "Activity · Prism Atelier" },
  frontend: { title: "Frontend Craft", kicker: "Prism Atelier" },
  tracer: { title: "Trace the Request", kicker: "Activity · The Undercore" },
  backend: { title: "Backend Engineering", kicker: "The Undercore" },
  ai: { title: "Train a Consciousness Engine", kicker: "Activity · Synapse Reach" },
  rag: { title: "RAG Explorer", kicker: "Activity · Synapse Reach" },
  research: { title: "Research Codex", kicker: "Synapse Reach · Publication" },
  projects: { title: "Project Exhibits", kicker: "Memory Vault" },
  achievements: { title: "Hall of Achievements", kicker: "Memory Vault" },
  contact: { title: "Signal Beacon", kicker: "Memory Vault · Contact & CV" },
};

export default function PanelHost() {
  const panel = useGame((s) => s.panel);
  const open = useGame((s) => s.openPanel);
  const dialog = useRef<HTMLDivElement>(null);
  const realm = panel ? realmById[interactables.find((i) => i.panel === panel)?.realm ?? "nexus"] : null;

  useEffect(() => { if (panel) dialog.current?.focus(); }, [panel]);

  const body = (p: PanelId) => {
    switch (p) {
      case "welcome": return <P.Welcome />;
      case "logic": return <LogicChallenge />;
      case "about": return <P.About />;
      case "education": return <P.Education />;
      case "timeline": return <P.Timeline />;
      case "studio": return <InterfaceStudio />;
      case "frontend": return <P.FrontendSkills openStudio={() => open("studio")} />;
      case "tracer": return <RequestTracer />;
      case "backend": return <P.BackendSkills openTracer={() => open("tracer")} />;
      case "ai": return <AIExperiment />;
      case "rag": return <RagExplorer />;
      case "research": return <P.Research openRag={() => open("rag")} />;
      case "projects": return <P.Projects />;
      case "achievements": return <P.Achievements />;
      case "contact": return <P.Contact />;
    }
  };

  return (
    <AnimatePresence>
      {panel && (
        <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => open(null)}>
          <motion.div
            ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="panel-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 260 }}
            className="glass scrollbar-thin relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-2xl p-5 outline-none sm:rounded-2xl sm:p-7"
            style={{ borderColor: realm ? `${realm.color}55` : undefined, boxShadow: realm ? `0 0 60px -15px ${realm.color}` : undefined }}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <div className="label-sm" style={{ color: realm?.accent }}>{TITLES[panel].kicker}</div>
                <h3 id="panel-title" className="font-display text-2xl sm:text-3xl">{TITLES[panel].title}</h3>
              </div>
              <button onClick={() => open(null)} className="btn-ghost !px-3" aria-label="Close panel (Esc)">✕ <span className="hidden sm:inline kbd">Esc</span></button>
            </div>
            {body(panel)}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
