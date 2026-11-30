# NEXORA — Creative Direction (Milestone 1)

## 1. Reading the original concept

The brief's NEXORA is strong on atmosphere (an alien civilization, floating islands, bioluminescence) and on goals (learn, explore, then remember Israt Jahan). Its weak point is the *link* between the two halves: the alien world and the engineering content are only joined by metaphor ("this crystal = database"). A visitor could admire the scenery and never notice the lessons, or read the lessons and wonder why they needed a planet.

## 2. Three directions

| | A. NEXORA as briefed | B. THE LATTICE | C. NEXORA: THE LIVING STACK (chosen) |
|---|---|---|---|
| Premise | Visitor lands on an alien planet with five themed realms. | Visitor is shrunk inside a running computer; cities are processes, roads are buses. | An alien civilization whose living ecosystem *is* a full-stack system. Its energy ("Lumen") travels between islands as packets, its memory grows as crystals, its minds are neural forests. |
| Originality | Medium: floating-island sci-fi is familiar. | Medium: "inside the computer" has been done many times (Tron and others). | High: the world is the diagram. Every visual element maps to a concept you can poke at. |
| Visual impact | High | Medium: circuit-board looks get repetitive. | High: keeps all of A's bioluminescent visuals. |
| Immersion | High | Medium | High |
| Educational value | Medium: the metaphors are attached afterwards. | High but dry | High: a light bridge *is* a request path, and the Undercore sits literally beneath the islands because backends sit under UIs. |
| Usability for non-gamers | Medium | Medium | High: a hovering "wisp" avatar (no limbs, no falling off ledges), click-to-travel map, and Recruiter Mode one click away. |
| Feasibility and performance | Medium: needs heavy art assets. | High | High: everything is procedural geometry and shaders, so there are **zero external 3D assets**, no licensing risk, and a small download. |

## 3. Decision

**C: keep the NEXORA name and aesthetic, but make the world a functioning system rather than a backdrop.** The tagline "Beyond Everything We Know" stays. Underneath it, the experience quietly argues: *everything you see here is something real engineers build.*

Other changes from the brief, and why:
- **Third-person "Wisp" avatar** instead of a humanoid. It is readable at any distance, needs no rigged model, and it can't trip or fall, which matters for recruiters who don't play games.
- **A central hub (Nexus Plaza)** with five **Dimension Gates** connects the realms. This shows realm choice from the very first second and makes "no forced order" obvious.
- **Honest AI.** The classifier is a real (tiny) neural network trained in the browser on synthetic data. The RAG demo does real retrieval (TF-IDF vectors and cosine similarity) with extractive answers, and is labeled as having no LLM. NYRA is openly rule-based. That honesty is also on-theme: Israt's paper is about *reducing hallucination*.
- **The RAG Explorer includes a "retrieval off" switch** that shows ungrounded answer behavior, which links the demo directly to the MIET 2026 publication.

## 4. World map

```
                    [ ORIGIN SPIRE ]
                    identity · timeline
                          │
   [ MEMORY VAULT ] ── ( NEXUS PLAZA ) ── [ PRISM ATELIER ]
   projects · papers      hub · gates       frontend studio
                     ╱               ╲
         [ SYNAPSE REACH ]        [ THE UNDERCORE ]
         AI · RAG · classifier    backend · request tracer
```

Bridges of light connect each realm to the hub, and Lumen packets travel along them. Ten Memory Crystals are hidden around the edges.

## 5. Realm identities

| Realm (brief name) | Palette | Signature form | Real-world mapping |
|---|---|---|---|
| Origin Spire (Origin City) | warm gold and white | a tall spiral spire with orbiting rings | About, education, timeline |
| Prism Atelier (Creation Lab) | magenta and cyan | refracting glass panes | Build Your Interface |
| The Undercore (Neural Core) | deep green and amber | server monoliths around a glowing pit | Trace the Request |
| Synapse Reach (Intelligence Dim.) | violet | a neural forest of nodes and synapses | AI Experiment, RAG Explorer |
| Memory Vault (Knowledge Archive) | ice blue | crystal obelisks, floating tomes | Projects, research, contact |
| Nexus Plaza (hub) | electric blue | five gates and a beacon | Logic Challenge terminal, NYRA's home |

## 6. Fictional science and real concepts

| Fiction | Real concept |
|---|---|
| Lumen (living energy) | data packets and network traffic; energy budgets map to compute cost |
| Memory Crystals | persistent storage, indexing and vector embeddings |
| Dimension Gates | routing, DNS and API gateways |
| Consciousness Engines | neural networks: weighted sums and activations |
| Knowledge Fields | knowledge graphs and information theory |
| Echo Drift | LLM hallucination: confident output without grounding |

## 7. Interaction architecture

- Landing → **Enter the Unknown** (a cinematic camera dive) → spawn at Nexus Plaza.
- At any time: **Recruiter Mode** (`/recruiter`, server-rendered and SEO friendly), **2D mode** (`/lite`), and **CV download**.
- Controls: WASD/arrows, drag to look, Space jumps, Shift boosts, E interacts, M opens the map (click a realm to travel), J opens the journal, N opens NYRA, Esc pauses. On mobile: joystick, drag to look, and an interact button.
- Progress (discoveries, badges, scores) is stored locally in the browser. There are no accounts.
