"use client";
import { useMemo, useState } from "react";
import { corpus, docPoints, MIN_SCORE, retrieve } from "@/lib/rag";
import { useGame } from "@/store/useGame";

const SAMPLES = [
  "How does RAG reduce hallucination?",
  "Which project uses FAISS for semantic search?",
  "What does a Dimension Gate do?",
  "What does 422 mean?",
  "What is the capital of Mars?",
];

export default function RagExplorer() {
  const markUsed = useGame((s) => s.useActivity);
  const [q, setQ] = useState(SAMPLES[0]);
  const [asked, setAsked] = useState("");
  const [grounded, setGrounded] = useState(true);
  const [openDoc, setOpenDoc] = useState<string | null>(null);
  const res = useMemo(() => (asked ? retrieve(asked) : null), [asked]);

  const ask = (text = q) => { setQ(text); setAsked(text); markUsed("rag"); };

  // scatter bounds
  const all = [...docPoints, ...(res ? [res.queryPoint] : [])];
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const sx = (x: number) => 20 + ((x - minX) / (maxX - minX || 1)) * 260;
  const sy = (y: number) => 20 + ((y - minY) / (maxY - minY || 1)) * 180;
  const topIdx = new Set(res?.top.map((t) => t.idx));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-violet-400/30 bg-violet-500/10 p-3 text-sm">
        <b className="text-violet-200">Real:</b> retrieval. Your question and {corpus.length} documents become TF-IDF vectors, and cosine similarity ranks them, all in your browser. <b className="text-violet-200">Simulated:</b> the answer step is <i>extractive</i>. It quotes the best-matching sentences instead of calling an LLM. Production systems like Israt's Product Hunt RAG Analyzer use neural embeddings (MiniLM) with FAISS instead.
      </div>

      <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="rag-q">Question</label>
        <input id="rag-q" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 rounded-full border border-white/15 bg-slate-900 px-4 py-2 text-sm" placeholder="Ask the archive…" />
        <button className="btn-primary !bg-violet-300" type="submit">Retrieve & answer</button>
      </form>
      <div className="flex flex-wrap gap-1.5">
        {SAMPLES.map((s) => <button key={s} onClick={() => ask(s)} className="chip hover:border-violet-300">{s}</button>)}
      </div>

      {res && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <section>
              <div className="label-sm">① Query → vector (top terms)</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {res.queryTerms.length ? res.queryTerms.map((t) => (
                  <span key={t.term} className={`chip font-mono ${t.weight === 0 ? "line-through opacity-40" : ""}`} title={t.weight === 0 ? "not in the archive vocabulary" : `weight ${t.weight.toFixed(2)}`}>{t.term} {t.weight > 0 && <span className="text-violet-300">{t.weight.toFixed(2)}</span>}</span>
                )) : <span className="text-xs text-slate-400">No meaningful terms.</span>}
              </div>
            </section>
            <section>
              <div className="label-sm">② Similarity scores (cosine)</div>
              <ul className="mt-1 space-y-1">
                {res.scores.map((s, rank) => (
                  <li key={s.doc.id}>
                    <button onClick={() => setOpenDoc(openDoc === s.doc.id ? null : s.doc.id)} className="flex w-full items-center gap-2 text-left text-xs">
                      <span className={`w-4 font-mono ${topIdx.has(s.idx) ? "text-violet-300" : "text-slate-500"}`}>{rank + 1}</span>
                      <span className={`w-44 truncate ${topIdx.has(s.idx) ? "text-white" : "text-slate-400"}`}>{s.doc.title}</span>
                      <span className="h-1.5 flex-1 rounded bg-white/10"><span className="block h-1.5 rounded bg-violet-400" style={{ width: `${Math.max(0, s.score) * 100}%` }} /></span>
                      <span className="w-10 text-right font-mono">{s.score.toFixed(2)}</span>
                    </button>
                    {openDoc === s.doc.id && <p className="ml-6 mt-1 rounded bg-black/40 p-2 text-xs text-slate-300"><span className="text-violet-300">{s.doc.source}:</span> {s.doc.text}</p>}
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-[11px] text-slate-500">Top 3 above {MIN_SCORE} become the context. Click any row to read the document.</p>
            </section>
          </div>
          <div className="space-y-3">
            <section>
              <div className="label-sm">③ Embedding space (2D PCA projection)</div>
              <svg viewBox="0 0 300 220" className="mt-1 w-full rounded-lg bg-black/40" role="img" aria-label="Documents and query projected into 2D">
                {res.top.map((t) => (
                  <line key={t.doc.id} x1={sx(res.queryPoint[0])} y1={sy(res.queryPoint[1])} x2={sx(docPoints[t.idx][0])} y2={sy(docPoints[t.idx][1])} stroke="#c4b5fd" strokeDasharray="3 3" />
                ))}
                {docPoints.map((p, i) => (
                  <g key={i}>
                    <circle cx={sx(p[0])} cy={sy(p[1])} r={topIdx.has(i) ? 6 : 4} fill={corpus[i].source === "Nexoran Codex" ? "#22d3ee" : corpus[i].source === "CS Notes" ? "#a3e635" : "#f0abfc"} opacity={topIdx.has(i) ? 1 : 0.55} />
                    {topIdx.has(i) && <text x={sx(p[0]) > 190 ? sx(p[0]) - 8 : sx(p[0]) + 8} y={sy(p[1]) + 3} textAnchor={sx(p[0]) > 190 ? "end" : "start"} fontSize="9" fill="#e2e8f0">{corpus[i].title.slice(0, 22)}</text>}
                  </g>
                ))}
                <polygon points={`${sx(res.queryPoint[0])},${sy(res.queryPoint[1]) - 8} ${sx(res.queryPoint[0]) + 7},${sy(res.queryPoint[1]) + 5} ${sx(res.queryPoint[0]) - 7},${sy(res.queryPoint[1]) + 5}`} fill="#fde68a" />
              </svg>
              <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-400">
                <span><span className="text-[#fde68a]">▲</span> your query</span><span><span className="text-cyan-400">●</span> Nexoran Codex</span><span><span className="text-lime-400">●</span> CS Notes</span><span><span className="text-fuchsia-300">●</span> Portfolio</span>
              </div>
            </section>
            <section className="rounded-xl border border-white/10 bg-black/40 p-3" aria-live="polite">
              <div className="flex items-center justify-between">
                <div className="label-sm">④ Answer</div>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={grounded} onChange={(e) => setGrounded(e.target.checked)} className="accent-violet-400" /> Retrieval on
                </label>
              </div>
              {grounded ? (
                res.answer ? (
                  <>
                    <p className="mt-2 text-sm">{res.answer.text}</p>
                    <p className="mt-2 text-[11px] text-slate-400">Sources: {res.top.map((t, i) => `[${i + 1}] ${t.doc.title}`).join(" · ")}</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-amber-200">I don't have enough information in the archive to answer that. <span className="text-slate-400">(No document scored above the threshold. Refusing beats inventing an answer.)</span></p>
                )
              ) : (
                <div className="mt-2 text-sm text-rose-200">
                  <p><b>Retrieval off: Echo Drift risk.</b> With no retrieved context, a generator has to rely only on what it memorized during training. For a fictional world like Nexora, or for private data, that knowledge doesn't exist, so a model either refuses or produces a fluent, confident and unsupported answer.</p>
                  <p className="mt-2 text-xs text-slate-400">This demo doesn't fake that output. The point is the difference: with retrieval, every claim above comes with a citation you can check.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
