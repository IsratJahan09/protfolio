import { profile, projects, publications, skills, education, competitive } from "@/data/portfolio";
import { crystals, realms, type PanelId, type RealmId } from "@/data/world";

/**
 * NYRA: a rule-based guide. No LLM is connected; replies are chosen by keyword matching.
 * To plug in a real model later, replace `nyraReply` with a call to your backend
 * (never call an AI provider directly from the browser with a secret key).
 */
export type NyraAction =
  | { type: "panel"; panel: PanelId; label: string }
  | { type: "travel"; realm: RealmId; label: string }
  | { type: "link"; href: string; label: string };

export type NyraReply = { text: string; actions?: NyraAction[] };

type Rule = { keys: string[]; reply: (ctx: Ctx) => NyraReply };
type Ctx = { visited: RealmId[]; crystals: string[]; playerPos: [number, number] };

const travel = (realm: RealmId): NyraAction => ({ type: "travel", realm, label: `Travel to ${realms.find((r) => r.id === realm)!.name}` });

const rules: Rule[] = [
  {
    keys: ["recruit", "hire", "cv", "resume", "quick", "hiring", "summary"],
    reply: () => ({
      text: `Short on time? Recruiter Mode has ${profile.name}'s whole profile on one clean page, and you can download the CV directly.`,
      actions: [{ type: "link", href: "/recruiter", label: "Open Recruiter Mode" }, { type: "link", href: profile.resumeUrl, label: "Download CV" }],
    }),
  },
  {
    keys: ["project", "built", "portfolio", "work", "github", "repo"],
    reply: () => ({
      text: `The Memory Vault holds ${projects.length} project exhibits: ${projects.map((p) => p.name).join(", ")}.`,
      actions: [{ type: "panel", panel: "projects", label: "Open Project Exhibits" }, travel("vault")],
    }),
  },
  {
    keys: ["research", "paper", "publication", "miet", "hallucination"],
    reply: () => ({
      text: `"${publications[0].title}" was accepted at ${publications[0].venue}. The Research Codex is in Synapse Reach.`,
      actions: [{ type: "panel", panel: "research", label: "Read the Research Codex" }, travel("synapse")],
    }),
  },
  {
    keys: ["rag", "retrieval", "embedding", "vector"],
    reply: () => ({
      text: "Retrieval-Augmented Generation works in two steps. First, find the documents most relevant to a question. Then answer using only those. The RAG Explorer lets you watch each step.",
      actions: [{ type: "panel", panel: "rag", label: "Open RAG Explorer" }],
    }),
  },
  {
    keys: ["ai", "neural", "machine learning", "ml", "model", "classifier"],
    reply: () => ({
      text: "In the Consciousness Engine Lab you train a real (very small) neural network right in your browser and watch its decision boundary form.",
      actions: [{ type: "panel", panel: "ai", label: "Open AI Experiment" }, travel("synapse")],
    }),
  },
  {
    keys: ["backend", "api", "server", "database", "sql", "request"],
    reply: () => ({
      text: `The Undercore is where requests get traced. Backend tools in ${profile.name.split(" ")[0]}'s kit: ${skills.backend.join(", ")}; databases: ${skills.databases.join(", ")}.`,
      actions: [{ type: "panel", panel: "tracer", label: "Trace a Request" }, travel("undercore")],
    }),
  },
  {
    keys: ["frontend", "design", "ui", "css", "react", "interface"],
    reply: () => ({
      text: "In the Prism Atelier you can build an interface and see the code change as you go. Every control explains the frontend concept behind it.",
      actions: [{ type: "panel", panel: "studio", label: "Open Interface Studio" }, travel("prism")],
    }),
  },
  {
    keys: ["education", "university", "study", "cgpa", "degree"],
    reply: () => ({
      text: `${education[0].degree}, ${education[0].school} (${education[0].period}), CGPA ${education[0].cgpa}.`,
      actions: [{ type: "panel", panel: "education", label: "Hall of Learning" }, travel("origin")],
    }),
  },
  {
    keys: ["contest", "icpc", "competitive", "programming", "algorithm"],
    reply: () => ({
      text: `${competitive.solved} problems solved; competed at ICPC 2024 Dhaka Regional. Want to test yourself? Try the Logic Challenge terminal in Nexus Plaza.`,
      actions: [{ type: "panel", panel: "logic", label: "Logic Challenge" }, { type: "panel", panel: "achievements", label: "Achievements" }],
    }),
  },
  {
    keys: ["contact", "email", "reach", "message", "linkedin"],
    reply: () => ({
      text: `You can send a message from the Signal Beacon, or email ${profile.email}.`,
      actions: [{ type: "panel", panel: "contact", label: "Open Signal Beacon" }],
    }),
  },
  {
    keys: ["who", "about", "israt", "you"],
    reply: () => ({
      text: `I'm NYRA, a rule-based guide (no LLM behind me). ${profile.name} is a ${profile.title}. The Origin Spire tells her story.`,
      actions: [{ type: "panel", panel: "about", label: "About Israt" }, travel("origin")],
    }),
  },
  {
    keys: ["crystal", "hidden", "secret", "hint", "find", "discover"],
    reply: (c) => {
      const left = crystals.filter((cr) => !c.crystals.includes(cr.id));
      if (!left.length) return { text: "You've found every Memory Crystal. The Archive is complete!" };
      const [px, pz] = c.playerPos;
      const near = left.sort((a, b) => Math.hypot(a.pos[0] - px, a.pos[1] - pz) - Math.hypot(b.pos[0] - px, b.pos[1] - pz))[0];
      const dx = near.pos[0] - px, dz = near.pos[1] - pz;
      const dir = `${dz < -4 ? "north" : dz > 4 ? "south" : ""}${dx > 4 ? "east" : dx < -4 ? "west" : ""}` || "right here";
      return { text: `I sense a crystal about ${Math.round(Math.hypot(dx, dz))} paces ${dir === "right here" ? "away, very close" : "to the " + dir}. Look for a cyan glow near island edges. ${left.length} remain.` };
    },
  },
  {
    keys: ["control", "move", "how", "help", "keys"],
    reply: () => ({ text: "WASD or arrows to move, drag to look, Shift to boost, Space to jump, E to interact, M for the map, J for your journal, Esc to pause. On a phone: use the joystick and drag to look." }),
  },
  {
    keys: ["where", "map", "lost", "go"],
    reply: (c) => {
      const unvisited = realms.filter((r) => !c.visited.includes(r.id));
      return {
        text: unvisited.length ? `You haven't been to ${unvisited.map((r) => r.name).join(", ")} yet. Press M to open the map and click a realm to travel there.` : "You've walked every realm. Press M anytime to fast-travel.",
        actions: unvisited.slice(0, 2).map((r) => travel(r.id)),
      };
    },
  },
  {
    keys: ["lumen", "gate", "nexora", "lore", "world"],
    reply: () => ({ text: "Everything in Nexora stands for something real. Lumen packets are network requests, the Gates are an API gateway, the Undercore is the backend, and the crystals are indexed memory. Every Memory Crystal explains one of these links." }),
  },
];

export function nyraReply(q: string, ctx: Ctx): NyraReply {
  const s = q.toLowerCase();
  let best: Rule | null = null, score = 0;
  for (const r of rules) {
    const sc = r.keys.reduce((n, k) => n + (new RegExp(`\\b${k}`).test(s) ? k.length : 0), 0);
    if (sc > score) { score = sc; best = r; }
  }
  if (best) return best.reply(ctx);
  return {
    text: "I'm a simple rule-based guide, so I might not understand that. Try asking about projects, research, RAG, the backend, crystals, controls, or how to contact Israt.",
    actions: [{ type: "link", href: "/recruiter", label: "Recruiter Mode" }],
  };
}

export const nyraGreeting: NyraReply = {
  text: "Welcome to Nexora, traveler. I'm NYRA, your guide. Fair warning: I'm rule-based, not a real AI. Explore at your own pace, or ask me where to go.",
  actions: [
    { type: "panel", panel: "welcome", label: "How this world works" },
    { type: "link", href: "/recruiter", label: "I'm a recruiter: skip to profile" },
  ],
};
