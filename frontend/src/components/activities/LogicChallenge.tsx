"use client";
import { useState } from "react";
import { useGame } from "@/store/useGame";
import { chime } from "@/lib/audio";

type Q = { prompt: string; code?: string; lang?: string; options: string[]; answer: number; hint: string; explain: string };
type Level = "beginner" | "intermediate" | "advanced";

const BANK: Record<Level, Q[]> = {
  beginner: [
    { prompt: "What is the time complexity of binary search on a sorted array of n elements?", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"], answer: 1, hint: "Each step throws away half of what's left.", explain: "Binary search halves the search range every step, so it takes about log₂(n) steps." },
    { prompt: "What does this print?", lang: "Python", code: "x = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x))", options: ["3", "4", "Error", "None"], answer: 1, hint: "Does `y = x` copy the list?", explain: "`y = x` copies the reference, not the list. Both names point to the same list object, so appending through y changes x too." },
    { prompt: "Which data structure is First-In-First-Out (FIFO)?", options: ["Stack", "Queue", "Binary tree", "Hash set"], answer: 1, hint: "Think of a line at a ticket counter.", explain: "A queue removes items in the order they were added. A stack is LIFO (last in, first out)." },
    { prompt: "What does this print?", lang: "JavaScript", code: "console.log(typeof null);", options: ['"null"', '"undefined"', '"object"', '"number"'], answer: 2, hint: "It's a famous historical quirk of JavaScript.", explain: '`typeof null` returns "object". It is a bug from JavaScript\'s first implementation that was never fixed, to avoid breaking the web.' },
    { prompt: "Which HTTP method is conventionally used to create a new resource?", options: ["GET", "POST", "DELETE", "HEAD"], answer: 1, hint: "The contact form in the Undercore uses it.", explain: "POST submits data to create a resource (usually answered with 201 Created). GET only reads." },
  ],
  intermediate: [
    { prompt: "What does this print?", lang: "Python", code: "print([i * i for i in range(5) if i % 2])", options: ["[0, 4, 16]", "[1, 9]", "[1, 4, 9, 16]", "[0, 1, 4, 9, 16]"], answer: 1, hint: "`i % 2` is truthy only for odd i.", explain: "range(5) is 0–4. The filter keeps odd numbers (1 and 3), and their squares are [1, 9]." },
    { prompt: "Worst-case time complexity of quicksort with a naive (first-element) pivot?", options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"], answer: 2, hint: "What happens on an already-sorted array?", explain: "On sorted input, each partition only removes one element, which gives n + (n−1) + … = O(n²). Random or median-of-three pivots avoid this in practice." },
    { prompt: "What does this print?", lang: "JavaScript", code: "console.log([1, 2, 3].map(x => x * 2).filter(x => x > 2));", options: ["[2, 4, 6]", "[4, 6]", "[3]", "[2]"], answer: 1, hint: "Map first, then filter.", explain: "map gives [2, 4, 6], and filter keeps the values greater than 2: [4, 6]." },
    { prompt: "Which SQL clause filters groups *after* aggregation?", options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"], answer: 1, hint: "WHERE runs before GROUP BY.", explain: "WHERE filters rows before grouping. HAVING filters the grouped results, e.g. `HAVING COUNT(*) > 5`." },
    { prompt: "Average-case lookup time in a well-distributed hash map?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 0, hint: "The hash function jumps straight to a bucket.", explain: "Hashing computes the bucket directly, which is O(1) on average. Collisions can degrade it to O(n) in the worst case." },
  ],
  advanced: [
    { prompt: "What does this print?", lang: "Python", code: "def f(a, l=[]):\n    l.append(a)\n    return l\n\nf(1)\nprint(f(2))", options: ["[2]", "[1, 2]", "[1]", "Error"], answer: 1, hint: "When are default arguments evaluated?", explain: "Default values are evaluated once, when the function is defined, so every call shares the same list. Use `l=None` and create the list inside the function." },
    { prompt: "In what order are the letters logged?", lang: "JavaScript", code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');", options: ["A B C D", "A D B C", "A D C B", "A C D B"], answer: 2, hint: "Microtasks run before the next macrotask.", explain: "Synchronous code runs first (A, D). Then the microtask queue runs (the promise callback, C), and only then the timer callback (B)." },
    { prompt: "Dijkstra's algorithm can give wrong answers when the graph has…", options: ["Cycles", "Negative edge weights", "More than 10⁵ nodes", "Undirected edges"], answer: 1, hint: "It assumes a finalized node never gets cheaper.", explain: "Dijkstra's greedy step assumes paths only get longer. A negative edge can break that, so use Bellman–Ford instead." },
    { prompt: "Space complexity of recursive DFS on a tree of height h (excluding the tree itself)?", options: ["O(1)", "O(h)", "O(n)", "O(n²)"], answer: 1, hint: "What lives on the call stack?", explain: "The recursion stack holds at most one frame per level on the current path, which is O(h). That is O(log n) for a balanced tree and O(n) for a degenerate one." },
    { prompt: "What does this print?", lang: "Python", code: "print(0.1 + 0.2 == 0.3)", options: ["True", "False", "Error", "0.3"], answer: 1, hint: "How are decimals stored in binary?", explain: "0.1 and 0.2 can't be represented exactly in binary floating point, and their sum is 0.30000000000000004. Compare floats with a tolerance, e.g. math.isclose." },
  ],
};

export default function LogicChallenge() {
  const record = useGame((s) => s.recordScore);
  const best = useGame((s) => s.bestScores);
  const [level, setLevel] = useState<Level | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const start = (l: Level) => { setLevel(l); setI(0); setPicked(null); setHint(false); setScore(0); setDone(false); };

  if (!level) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-300">Five questions per tier. There are hints, every answer is explained, and scoring is optional and stays in your browser.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(BANK) as Level[]).map((l, k) => (
            <button key={l} onClick={() => start(l)} className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-cyan-300">
              <div className="font-display text-lg capitalize">{l}</div>
              <div className="text-xs text-slate-400">{["Fundamentals & tracing", "Patterns & complexity", "Language quirks & algorithms"][k]}</div>
              {best[l] !== undefined && <div className="mt-2 text-xs text-cyan-300">Best: {best[l]}/5</div>}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const qs = BANK[level];
  if (done) {
    return (
      <div className="space-y-4 text-center">
        <div className="font-display text-4xl text-cyan-200">{score} / {qs.length}</div>
        <p className="text-slate-300">{score === 5 ? "Flawless! The Gates bow to you." : score >= 3 ? "Solid reasoning, traveler." : "Every expert started here. Read the explanations and try again."}</p>
        <div className="flex justify-center gap-2">
          <button className="btn-primary" onClick={() => start(level)}>Retry</button>
          <button className="btn-ghost" onClick={() => setLevel(null)}>Choose tier</button>
        </div>
      </div>
    );
  }

  const q = qs[i];
  const answered = picked !== null;
  const choose = (k: number) => {
    if (answered) return;
    setPicked(k);
    if (k === q.answer) { setScore((s) => s + 1); chime(1046); } else chime(220);
  };
  const next = () => {
    if (i + 1 >= qs.length) { record(level, score); setDone(true); return; }
    setI(i + 1); setPicked(null); setHint(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <button className="underline" onClick={() => setLevel(null)}>← tiers</button>
        <span className="capitalize">{level} · question {i + 1}/{qs.length} · score {score}</span>
      </div>
      <h4 className="font-display text-lg">{q.prompt}</h4>
      {q.code && (
        <div>
          <div className="label-sm">{q.lang}</div>
          <pre className="mt-1 overflow-x-auto rounded-lg bg-black/60 p-3 font-mono text-[13px] text-cyan-100">{q.code}</pre>
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
        {q.options.map((o, k) => {
          const state = !answered ? "border-white/15 hover:border-cyan-300" : k === q.answer ? "border-emerald-400 bg-emerald-500/15" : k === picked ? "border-rose-400 bg-rose-500/15" : "border-white/10 opacity-50";
          return (
            <button key={k} role="radio" aria-checked={picked === k} onClick={() => choose(k)} className={`rounded-lg border px-3 py-2 text-left font-mono text-sm transition ${state}`}>
              <span className="mr-2 text-slate-500">{String.fromCharCode(65 + k)}</span>{o}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {!answered && (hint ? <p className="text-sm text-amber-200">💡 {q.hint}</p> : <button className="text-sm text-amber-300 underline" onClick={() => setHint(true)}>Show hint</button>)}
        {answered && (
          <div className="rounded-lg bg-black/40 p-3 text-sm">
            <b className={picked === q.answer ? "text-emerald-300" : "text-rose-300"}>{picked === q.answer ? "Correct!" : "Not quite."}</b>{" "}
            <span className="text-slate-300">{q.explain}</span>
            <div className="mt-3"><button className="btn-primary" onClick={next}>{i + 1 >= qs.length ? "See result" : "Next →"}</button></div>
          </div>
        )}
      </div>
    </div>
  );
}
