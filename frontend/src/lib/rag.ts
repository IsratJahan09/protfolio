import { projects, publications } from "@/data/portfolio";

/**
 * A real (small) retrieval pipeline that runs in the browser:
 *   tokenize → TF-IDF vectors (stand-in for neural embeddings) → cosine similarity → top-k.
 * The "generation" step is EXTRACTIVE: it selects sentences from retrieved documents.
 * No large language model is called.
 */
export type Doc = { id: string; title: string; source: string; text: string };

export const corpus: Doc[] = [
  { id: "d1", source: "Nexoran Codex", title: "The Undercore Ledger", text: "The Undercore Ledger is the memory of Nexora's engine room. Every transfer of Lumen is written to the ledger before it is confirmed. Engineers on Earth call this a write-ahead log: databases record changes in a log first so that committed transactions survive crashes." },
  { id: "d2", source: "Nexoran Codex", title: "Dimension Gates", text: "Dimension Gates fold space so every realm is one step from Nexus Plaza. A gate inspects each traveler and sends them onward. On Earth this role is played by an API gateway or reverse proxy, which routes requests, terminates TLS and enforces rate limits." },
  { id: "d3", source: "Nexoran Codex", title: "Echo Drift", text: "Echo Drift afflicts minds cut off from the Memory Vault: they begin inventing confident memories. Earth engineers call this hallucination in large language models. Grounding answers in retrieved documents reduces hallucination because the model can quote evidence instead of guessing." },
  { id: "d4", source: "CS Notes", title: "What is Retrieval-Augmented Generation?", text: "Retrieval-Augmented Generation (RAG) answers a question in two stages. First a retriever finds the documents most similar to the question, usually by comparing embedding vectors. Then a generator writes an answer using only the retrieved context, and can cite its sources." },
  { id: "d5", source: "CS Notes", title: "Embeddings and vector search", text: "An embedding maps text to a vector of numbers so that similar meanings land close together. Cosine similarity measures the angle between two vectors. Vector indexes such as FAISS find the nearest neighbours among millions of vectors quickly." },
  { id: "d6", source: "CS Notes", title: "Neural networks", text: "A neural network is built from layers of neurons. Each neuron computes a weighted sum of its inputs plus a bias and applies an activation function such as ReLU or tanh. Training adjusts the weights with gradient descent using backpropagation." },
  { id: "d7", source: "CS Notes", title: "HTTP status codes", text: "HTTP status codes describe the result of a request. 2xx codes mean success, such as 200 OK and 201 Created. 4xx codes mean a client error, such as 401 Unauthorized or 422 Unprocessable Entity. 5xx codes mean the server failed." },
  { id: "d8", source: "CS Notes", title: "React components", text: "React builds interfaces from components: reusable functions that return UI. When state changes, React re-renders the components that depend on it. Props pass data from parent components to children." },
  ...projects.filter((p) => p.highlights.length).map((p, i) => ({
    id: `p${i}`, source: "Israt's Portfolio", title: p.name,
    text: `${p.name} by Israt Jahan: ${p.tagline} Built with ${p.stack.join(", ")}. ${p.highlights.join(" ")}`,
  })),
  { id: "r1", source: "Israt's Portfolio", title: "Research: Sentiment-Aware RAG", text: `${publications[0].title}. Accepted at ${publications[0].venue}. ${publications[0].plain}` },
];

const STOP = new Set("a an the of to and or in on at for by with is are was were be been it its this that these those as from into than then so such can do does how what which who why when where i you we they he she them our your their about using use used only first".split(" "));

export function tokenize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);
}
function stem(w: string) {
  w = w.replace(/-/g, "");
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

const docTokens = corpus.map((d) => tokenize(`${d.title} ${d.text}`));
const vocab = Array.from(new Set(docTokens.flat())).sort();
const vIndex = new Map(vocab.map((w, i) => [w, i]));
const df = vocab.map((w) => docTokens.filter((t) => t.includes(w)).length);
const idf = df.map((d) => Math.log((corpus.length + 1) / (d + 1)) + 1);

function vectorize(tokens: string[]) {
  const v = new Float32Array(vocab.length);
  for (const t of tokens) { const i = vIndex.get(t); if (i !== undefined) v[i] += 1; }
  for (let i = 0; i < v.length; i++) v[i] *= idf[i];
  const n = norm(v) || 1;
  for (let i = 0; i < v.length; i++) v[i] /= n;
  return v;
}
const docVecs = docTokens.map(vectorize);
function norm(v: Float32Array) { return Math.sqrt(dot(v, v)); }
function dot(a: Float32Array, b: Float32Array) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }

/** 2D projection of document vectors via PCA (power iteration), for the "embedding space" map. */
function pca2(vecs: Float32Array[]) {
  const D = vocab.length, N = vecs.length;
  const mean = new Float32Array(D);
  vecs.forEach((v) => v.forEach((x, i) => (mean[i] += x / N)));
  const X = vecs.map((v) => v.map((x, i) => x - mean[i]));
  const comps: Float32Array[] = [];
  for (let c = 0; c < 2; c++) {
    let w = new Float32Array(D).map((_, i) => Math.sin(i * (c + 1) * 1.7) + 0.01);
    for (let it = 0; it < 60; it++) {
      const scores = X.map((x) => dot(x, w));
      const nw = new Float32Array(D);
      X.forEach((x, n) => x.forEach((xi, i) => (nw[i] += xi * scores[n])));
      for (const pc of comps) { const p = dot(nw, pc); for (let i = 0; i < D; i++) nw[i] -= p * pc[i]; }
      const nn = norm(nw) || 1;
      w = nw.map((x) => x / nn);
    }
    comps.push(w);
  }
  return { mean, comps };
}
const P = pca2(docVecs);
export function project2(v: Float32Array): [number, number] {
  const c = v.map((x, i) => x - P.mean[i]);
  return [dot(c, P.comps[0]), dot(c, P.comps[1])];
}
export const docPoints = docVecs.map(project2);

export type Retrieval = {
  queryTerms: { term: string; weight: number }[];
  scores: { doc: Doc; score: number; idx: number }[];
  top: { doc: Doc; score: number; idx: number }[];
  queryPoint: [number, number];
  answer: { text: string; cites: number[] } | null;
};

export const MIN_SCORE = 0.08;

export function retrieve(q: string, k = 3): Retrieval {
  const qt = tokenize(q);
  const qv = vectorize(qt);
  const queryTerms = Array.from(new Set(qt)).map((t) => ({ term: t, weight: vIndex.has(t) ? qv[vIndex.get(t)!] : 0 })).sort((a, b) => b.weight - a.weight);
  const scores = corpus.map((doc, idx) => ({ doc, idx, score: dot(qv, docVecs[idx]) })).sort((a, b) => b.score - a.score);
  const top = scores.slice(0, k).filter((s) => s.score >= MIN_SCORE);
  let answer: Retrieval["answer"] = null;
  if (top.length) {
    const qs = new Set(qt);
    const sents = top.flatMap((t, rank) =>
      t.doc.text.split(/(?<=\.)\s+/).map((s) => ({ s, rank, sc: tokenize(s).filter((w) => qs.has(w)).length + (top.length - rank) * 0.01 }))
    ).filter((x) => x.sc >= 1).sort((a, b) => b.sc - a.sc).slice(0, 2);
    if (sents.length) answer = { text: sents.map((x) => `${x.s} [${x.rank + 1}]`).join(" "), cites: Array.from(new Set(sents.map((x) => x.rank + 1))) };
  }
  return { queryTerms, scores, top, queryPoint: project2(qv), answer };
}
