"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nyraGreeting, nyraReply, type NyraAction, type NyraReply } from "@/lib/nyra";
import { realmById } from "@/data/world";
import { useGame } from "@/store/useGame";

type Msg = { from: "you" | "nyra"; text: string; actions?: NyraAction[] };

export default function Nyra() {
  const open = useGame((s) => s.nyraOpen);
  const setOpen = useGame((s) => s.setNyra);
  const enabled = useGame((s) => s.nyraEnabled);
  const realm = useGame((s) => s.currentRealm);
  const router = useRouter();
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "nyra", ...nyraGreeting }]);
  const [q, setQ] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const lastRealm = useRef<string | null>(null);

  // NYRA comments when you enter a new realm
  useEffect(() => {
    if (!realm || realm === lastRealm.current) return;
    lastRealm.current = realm;
    if (realm === "nexus") return;
    const r = realmById[realm];
    setMsgs((m) => [...m, { from: "nyra", text: `${r.name}: ${r.lore}` }]);
  }, [realm]);

  useEffect(() => { list.current?.scrollTo({ top: 1e6, behavior: "smooth" }); }, [msgs, open]);

  if (!enabled) return null;

  const send = (text: string) => {
    if (!text.trim()) return;
    const g = useGame.getState();
    const r: NyraReply = nyraReply(text, { visited: g.visited, crystals: g.crystals, playerPos: g.playerPos });
    setMsgs((m) => [...m, { from: "you", text }, { from: "nyra", ...r }]);
    setQ("");
  };

  const act = (a: NyraAction) => {
    const g = useGame.getState();
    if (a.type === "panel") g.openPanel(a.panel);
    else if (a.type === "travel") { const c = realmById[a.realm].center; g.teleportTo(c[0], c[1]); }
    else if (a.href.startsWith("/") && !a.href.endsWith(".pdf")) router.push(a.href);
    else window.open(a.href, "_blank");
  };

  return (
    <>
      {!open && <button onClick={() => setOpen(true)} aria-expanded={open} aria-controls="nyra-panel"
        className="pointer-events-auto group flex items-center gap-2 rounded-full border border-fuchsia-300/40 bg-fuchsia-500/15 px-3 py-2 text-sm text-fuchsia-100 backdrop-blur hover:bg-fuchsia-500/25">
        <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-fuchsia-300 opacity-60" /><span className="relative inline-flex h-3 w-3 rounded-full bg-fuchsia-300" /></span>
        NYRA <span className="kbd hidden sm:inline">N</span>
      </button>}
      <AnimatePresence>
        {open && (
          <motion.section id="nyra-panel" aria-label="NYRA guide" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="glass pointer-events-auto fixed bottom-24 right-3 z-30 flex max-h-[60vh] w-[min(380px,calc(100vw-24px))] flex-col rounded-2xl !border-fuchsia-300/30 sm:bottom-6 sm:right-6">
            <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-3">
                <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden><polygon points="15,3 26,15 15,27 4,15" fill="#f0abfc" opacity=".9" /><circle cx="15" cy="15" r="12" fill="none" stroke="#e879f9" /></svg>
                <div><div className="font-display text-sm tracking-widest text-fuchsia-100">NYRA</div><div className="text-[10px] text-slate-400">rule-based guide · no LLM</div></div>
              </div>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white" aria-label="Close NYRA">✕</button>
            </header>
            <div ref={list} className="scrollbar-thin flex-1 space-y-3 overflow-y-auto px-4 py-3" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={m.from === "you" ? "text-right" : ""}>
                  <div className={`inline-block max-w-[90%] rounded-2xl px-3 py-2 text-left text-sm ${m.from === "you" ? "bg-cyan-400/15 text-cyan-50" : "bg-fuchsia-400/10 text-slate-100"}`}>{m.text}</div>
                  {m.actions && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.actions.map((a) => <button key={a.label} onClick={() => act(a)} className="rounded-full border border-fuchsia-300/40 px-2.5 py-1 text-xs text-fuchsia-100 hover:bg-fuchsia-400/20">{a.label}</button>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 px-4 pb-2">
              {["Show projects", "Hint for a crystal", "Where should I go?", "I'm a recruiter"].map((s) => (
                <button key={s} onClick={() => send(s)} className="chip hover:border-fuchsia-300">{s}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="flex gap-2 border-t border-white/10 p-3">
              <label htmlFor="nyra-q" className="sr-only">Ask NYRA</label>
              <input id="nyra-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about the world, projects, RAG…" className="min-w-0 flex-1 rounded-full border border-white/15 bg-slate-900 px-3 py-1.5 text-sm" />
              <button className="btn-primary !bg-fuchsia-300 !px-3" aria-label="Send">➤</button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
