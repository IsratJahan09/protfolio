"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { PanelId, RealmId } from "@/data/world";

export type Quality = "high" | "low";

type Settings = {
  sound: boolean;
  reducedMotion: boolean;
  quality: Quality;
  nyraEnabled: boolean;
  invertY: boolean;
};

type Progress = {
  visited: RealmId[];
  crystals: string[];
  activitiesUsed: string[];
  bestScores: Record<string, number>; // logic challenge per difficulty
};

type UI = {
  phase: "landing" | "entering" | "world";
  panel: PanelId | null;
  mapOpen: boolean;
  paused: boolean;
  journalOpen: boolean;
  nyraOpen: boolean;
  nearby: { id: string; label: string; panel?: PanelId; crystal?: string } | null;
  currentRealm: RealmId | null;
  toast: { text: string; sub?: string; key: number } | null;
  teleport: { x: number; z: number; key: number } | null;
  playerPos: [number, number];
  crystalView: string | null;
};

type Actions = {
  setPhase: (p: UI["phase"]) => void;
  openPanel: (p: PanelId | null) => void;
  setMap: (v: boolean) => void;
  setPaused: (v: boolean) => void;
  setJournal: (v: boolean) => void;
  setNyra: (v: boolean) => void;
  setNearby: (n: UI["nearby"]) => void;
  enterRealm: (r: RealmId | null, name?: string, sub?: string) => void;
  collectCrystal: (id: string, title: string) => void;
  useActivity: (id: string) => void;
  recordScore: (level: string, score: number) => void;
  toastMsg: (text: string, sub?: string) => void;
  teleportTo: (x: number, z: number) => void;
  setPlayerPos: (x: number, z: number) => void;
  setCrystalView: (id: string | null) => void;
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  resetProgress: () => void;
};

export type GameState = Settings & Progress & UI & Actions;

const emptyProgress: Progress = { visited: [], crystals: [], activitiesUsed: [], bestScores: {} };

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      sound: false,
      reducedMotion: false,
      quality: "high",
      nyraEnabled: true,
      invertY: false,
      ...emptyProgress,
      phase: "landing",
      panel: null,
      mapOpen: false,
      paused: false,
      journalOpen: false,
      nyraOpen: false,
      nearby: null,
      currentRealm: null,
      toast: null,
      teleport: null,
      playerPos: [0, 6],
      crystalView: null,

      setPhase: (phase) => set({ phase }),
      openPanel: (panel) => set({ panel, mapOpen: false, journalOpen: false }),
      setMap: (mapOpen) => set({ mapOpen, panel: null, journalOpen: false }),
      setPaused: (paused) => set({ paused }),
      setJournal: (journalOpen) => set({ journalOpen, panel: null, mapOpen: false }),
      setNyra: (nyraOpen) => set({ nyraOpen }),
      setNearby: (nearby) => {
        const cur = get().nearby;
        if (cur?.id === nearby?.id) return;
        set({ nearby });
      },
      enterRealm: (r, name, sub) => {
        if (get().currentRealm === r) return;
        const visited = r && !get().visited.includes(r) ? [...get().visited, r] : get().visited;
        set({ currentRealm: r, visited });
        if (r && name) get().toastMsg(name, sub);
      },
      collectCrystal: (id, title) => {
        if (get().crystals.includes(id)) return;
        set({ crystals: [...get().crystals, id] });
        get().toastMsg(`Memory Crystal recovered: ${title}`, `${get().crystals.length} / 10 in your Journal (J)`);
      },
      useActivity: (id) => {
        if (get().activitiesUsed.includes(id)) return;
        set({ activitiesUsed: [...get().activitiesUsed, id] });
      },
      recordScore: (level, score) => {
        const prev = get().bestScores[level] ?? 0;
        if (score > prev) set({ bestScores: { ...get().bestScores, [level]: score } });
      },
      toastMsg: (text, sub) => set({ toast: { text, sub, key: Date.now() } }),
      teleportTo: (x, z) => set({ teleport: { x, z, key: Date.now() }, mapOpen: false }),
      setPlayerPos: (x, z) => set({ playerPos: [x, z] }),
      setCrystalView: (crystalView) => set({ crystalView }),
      setSetting: (k, v) => set({ [k]: v } as Partial<GameState>),
      resetProgress: () => set({ ...emptyProgress }),
    }),
    {
      name: "nexora-progress-v1",
      storage: createJSONStorage(() => {
        try {
          return localStorage;
        } catch {
          const m = new Map<string, string>();
          return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
        }
      }),
      partialize: (s) => ({
        sound: s.sound, reducedMotion: s.reducedMotion, quality: s.quality, nyraEnabled: s.nyraEnabled,
        invertY: s.invertY, visited: s.visited, crystals: s.crystals, activitiesUsed: s.activitiesUsed,
        bestScores: s.bestScores,
      }),
    }
  )
);

export type Badge = { id: string; name: string; desc: string; earned: (s: GameState) => boolean };

export const badges: Badge[] = [
  { id: "first-step", name: "First Light", desc: "Enter Nexora", earned: (s) => s.visited.length > 0 },
  { id: "wanderer", name: "Realm Walker", desc: "Visit all six regions", earned: (s) => s.visited.length >= 6 },
  { id: "finder", name: "Crystal Finder", desc: "Recover your first Memory Crystal", earned: (s) => s.crystals.length >= 1 },
  { id: "archivist", name: "Archivist", desc: "Recover all 10 Memory Crystals", earned: (s) => s.crystals.length >= 10 },
  { id: "designer", name: "Interface Weaver", desc: "Build an interface in the Prism Atelier", earned: (s) => s.activitiesUsed.includes("studio") },
  { id: "tracer", name: "Packet Tracer", desc: "Trace a request through the Undercore", earned: (s) => s.activitiesUsed.includes("tracer") },
  { id: "trainer", name: "Engine Trainer", desc: "Train a Consciousness Engine", earned: (s) => s.activitiesUsed.includes("ai") },
  { id: "grounded", name: "Grounded Mind", desc: "Run a retrieval in the RAG Explorer", earned: (s) => s.activitiesUsed.includes("rag") },
  { id: "logician", name: "Logician", desc: "Score 4+ on any Logic Challenge", earned: (s) => Object.values(s.bestScores).some((v) => v >= 4) },
];

// Exposed for debugging and automated tests (read-only use recommended).
if (typeof window !== "undefined") (window as unknown as { __nexora: typeof useGame }).__nexora = useGame;
