export type RealmId = "nexus" | "origin" | "prism" | "undercore" | "synapse" | "vault";

export type Realm = {
  id: RealmId;
  name: string;
  briefName: string;
  subtitle: string;
  color: string;
  accent: string;
  center: [number, number]; // x, z
  radius: number;
  lore: string;
};

const R = 64;
const at = (deg: number): [number, number] => [
  Math.round(Math.cos((deg * Math.PI) / 180) * R * 100) / 100,
  Math.round(Math.sin((deg * Math.PI) / 180) * R * 100) / 100,
];

export const realms: Realm[] = [
  {
    id: "nexus", name: "Nexus Plaza", briefName: "Hub", subtitle: "Where every path begins",
    color: "#3b82f6", accent: "#93c5fd", center: [0, 0], radius: 17,
    lore: "The plaza where the five Dimension Gates meet. In real systems this is the router: one entry point that sends each request on to the right service.",
  },
  {
    id: "origin", name: "Origin Spire", briefName: "Origin City", subtitle: "Identity · Education · Journey",
    color: "#f5b942", accent: "#fde68a", center: at(-90), radius: 18,
    lore: "The oldest structure in Nexora. Its rings record the journey of the one who built this world.",
  },
  {
    id: "prism", name: "Prism Atelier", briefName: "Creation Lab", subtitle: "Frontend · Interfaces · Design",
    color: "#e040fb", accent: "#67e8f9", center: at(-18), radius: 18,
    lore: "Light enters the Atelier raw and leaves as interface. This is where the components of the visible world get assembled.",
  },
  {
    id: "undercore", name: "The Undercore", briefName: "Neural Core", subtitle: "Backend · APIs · Databases",
    color: "#22c55e", accent: "#fbbf24", center: at(54), radius: 18,
    lore: "Beneath the islands is the machinery that keeps Nexora running. Every Lumen packet passes through here.",
  },
  {
    id: "synapse", name: "Synapse Reach", briefName: "Intelligence Dimension", subtitle: "AI · ML · RAG · Research",
    color: "#8b5cf6", accent: "#c4b5fd", center: at(126), radius: 18,
    lore: "A forest of Consciousness Engines. Each glowing node computes a weighted sum, and together they learn.",
  },
  {
    id: "vault", name: "Memory Vault", briefName: "Knowledge Archive", subtitle: "Projects · Publications · Contact",
    color: "#38bdf8", accent: "#e0f2fe", center: at(198), radius: 18,
    lore: "Every finished creation is stored here as a crystal, indexed so it can be found again.",
  },
];

export const realmById = Object.fromEntries(realms.map((r) => [r.id, r])) as Record<RealmId, Realm>;

export type PanelId =
  | "welcome" | "logic" | "about" | "education" | "timeline" | "studio" | "frontend"
  | "tracer" | "backend" | "ai" | "rag" | "research" | "projects" | "achievements" | "contact";

export type Interactable = {
  id: string;
  realm: RealmId;
  label: string;
  panel: PanelId;
  offset: [number, number]; // relative to realm center (x, z)
  kind: "terminal" | "monolith" | "orb" | "book" | "screen";
};

export const interactables: Interactable[] = [
  { id: "i-welcome", realm: "nexus", label: "Welcome Stone", panel: "welcome", offset: [-5.5, 4.5], kind: "monolith" },
  { id: "i-logic", realm: "nexus", label: "Logic Challenge Terminal", panel: "logic", offset: [5.5, 4.5], kind: "terminal" },
  { id: "i-about", realm: "origin", label: "Spire Heart — About Israt", panel: "about", offset: [0, 7], kind: "orb" },
  { id: "i-edu", realm: "origin", label: "Hall of Learning — Education", panel: "education", offset: [-8, -2], kind: "monolith" },
  { id: "i-time", realm: "origin", label: "Ring of Time — Journey", panel: "timeline", offset: [8, -2], kind: "screen" },
  { id: "i-studio", realm: "prism", label: "Interface Studio", panel: "studio", offset: [-4, 6], kind: "screen" },
  { id: "i-front", realm: "prism", label: "Frontend Skill Prism", panel: "frontend", offset: [6, -5], kind: "orb" },
  { id: "i-tracer", realm: "undercore", label: "Request Tracer Console", panel: "tracer", offset: [-6, 6], kind: "terminal" },
  { id: "i-back", realm: "undercore", label: "Backend Skill Monolith", panel: "backend", offset: [7, -4], kind: "monolith" },
  { id: "i-ai", realm: "synapse", label: "Consciousness Engine Lab", panel: "ai", offset: [6, 5], kind: "orb" },
  { id: "i-rag", realm: "synapse", label: "RAG Explorer", panel: "rag", offset: [-7, 4], kind: "terminal" },
  { id: "i-research", realm: "synapse", label: "Research Codex — MIET 2026", panel: "research", offset: [0, -8], kind: "book" },
  { id: "i-proj", realm: "vault", label: "Project Exhibits", panel: "projects", offset: [5, 6], kind: "monolith" },
  { id: "i-ach", realm: "vault", label: "Hall of Achievements", panel: "achievements", offset: [-7, -3], kind: "orb" },
  { id: "i-contact", realm: "vault", label: "Signal Beacon — Contact & CV", panel: "contact", offset: [5, -7], kind: "terminal" },
];

export type Crystal = {
  id: string;
  title: string;
  fiction: string;
  real: string;
  pos: [number, number]; // absolute x, z
};

// Hidden Memory Crystals: each pairs a piece of Nexoran "science" with the real concept behind it.
export const crystals: Crystal[] = [
  { id: "c1", title: "Lumen", pos: [10, 10],
    fiction: "Nexora's living energy. It flows in discrete pulses along the bridges.",
    real: "Networks move data in packets: small chunks with headers (where they're going) and payloads (the data). A web page load can involve thousands of packets." },
  { id: "c2", title: "Dimension Gates", pos: [-12, 9],
    fiction: "Five gates fold space so that any realm is one step from the plaza.",
    real: "An API gateway or reverse proxy is the single entry point that routes each request to the right service, and often handles TLS, rate limiting and auth along the way." },
  { id: "c3", title: "Spire Rings", pos: [realms[1].center[0] + 13, realms[1].center[1] - 9],
    fiction: "The Spire adds a ring for each era it lives through.",
    real: "Version control (Git) keeps an append-only history of commits, so you can always go back and see how a project evolved." },
  { id: "c4", title: "Refraction Law", pos: [realms[2].center[0] + 12, realms[2].center[1] + 10],
    fiction: "In the Atelier, one beam of light splits into many panes that each show the same source.",
    real: "In React, one source of state can render many components. When the state changes, every component that depends on it re-renders." },
  { id: "c5", title: "Undercore Ledger", pos: [realms[3].center[0] + 12, realms[3].center[1] + 9],
    fiction: "The Undercore never forgets a transfer, even when the lights fail.",
    real: "Database transactions are ACID (Atomic, Consistent, Isolated, Durable). A committed write survives crashes because it is first recorded in a write-ahead log." },
  { id: "c6", title: "Gatekeeper Sigils", pos: [realms[3].center[0] - 13, realms[3].center[1] - 6],
    fiction: "Only bearers of a valid sigil may enter the core.",
    real: "Authentication proves who you are (e.g. a signed JWT). Authorization decides what you may do. Password hashes (bcrypt/argon2) are stored, never the passwords themselves." },
  { id: "c7", title: "Consciousness Engines", pos: [realms[4].center[0] - 12, realms[4].center[1] + 10],
    fiction: "Each glowing node listens to its neighbours, weighs their voices, and decides how brightly to shine.",
    real: "An artificial neuron computes a weighted sum of its inputs plus a bias, then applies an activation function such as ReLU or sigmoid." },
  { id: "c8", title: "Echo Drift", pos: [realms[4].center[0] + 13, realms[4].center[1] - 8],
    fiction: "Minds cut off from the Vault start to echo themselves, inventing confident memories that never happened.",
    real: "LLM hallucination: fluent but unsupported output. Retrieval-Augmented Generation grounds answers in retrieved documents, which is the subject of Israt's MIET 2026 paper." },
  { id: "c9", title: "Crystal Lattice Index", pos: [realms[5].center[0] - 10, realms[5].center[1] + 11],
    fiction: "Vault crystals are shelved by how they resonate, so similar memories sit side by side.",
    real: "Vector databases (FAISS, pgvector) store embeddings and use approximate nearest-neighbour indexes to find similar items quickly, even among millions." },
  { id: "c10", title: "Knowledge Fields", pos: [-3, -13],
    fiction: "Where two facts touch, a thread of light forms between them.",
    real: "Knowledge graphs store facts as (subject, relation, object) triples. Search engines and assistants use them to connect entities." },
];

/** Bridge segments from hub to each realm (for walkability + rendering). */
export const bridges = realms
  .filter((r) => r.id !== "nexus")
  .map((r) => {
    const len = Math.hypot(r.center[0], r.center[1]);
    const hub = 15.5; // start at the plaza's edge so bridges don't cut across it
    const from: [number, number] = [(r.center[0] / len) * hub, (r.center[1] / len) * hub];
    const to: [number, number] = [r.center[0] - (r.center[0] / len) * (r.radius - 1.5), r.center[1] - (r.center[1] / len) * (r.radius - 1.5)];
    return { id: r.id, from, to, width: 5 };
  });
