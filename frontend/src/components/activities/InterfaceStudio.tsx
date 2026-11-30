"use client";
import { useEffect, useMemo, useState } from "react";
import { useGame } from "@/store/useGame";

type Block = "nav" | "hero" | "cards" | "cta";
const BLOCK_NAMES: Record<Block, string> = { nav: "Navbar", hero: "Hero", cards: "Card grid", cta: "Call-to-action" };
const FONTS = {
  "Sora (geometric sans)": "'Sora Variable', sans-serif",
  "Unbounded (display)": "'Unbounded Variable', sans-serif",
  "Georgia (serif)": "Georgia, serif",
  "JetBrains Mono (mono)": "'JetBrains Mono Variable', monospace",
};
const THEMES = [
  { name: "Nexora night", bg: "#0b1022", fg: "#e2e8f0", accent: "#22d3ee" },
  { name: "Paper", bg: "#faf7f0", fg: "#1f2937", accent: "#c2410c" },
  { name: "Forest", bg: "#052e16", fg: "#dcfce7", accent: "#facc15" },
  { name: "Grape", bg: "#2e1065", fg: "#f5f3ff", accent: "#f472b6" },
];

const concepts: Record<string, string> = {
  theme: "Design tokens: colors live in variables (CSS custom properties). Changing one token restyles every component that uses it, which is how real design systems stay consistent.",
  font: "Typography: font-family, size and line-height carry most of a UI's personality. Pair a distinctive display face with a readable body face.",
  radius: "Border-radius and padding are part of the 'box model'. Every element is a box: content, padding, border and margin.",
  layout: "Layout: Flexbox arranges items along one axis, and CSS Grid arranges them in rows and columns. The card grid uses `grid-template-columns: repeat(N, 1fr)`.",
  order: "Component-based architecture: the page is a list of independent components. Reordering them changes the page without rewriting any of them, the same way React renders an array of components.",
  viewport: "Responsive design: the same components adapt to the screen width. Media queries (or Tailwind's `md:` prefixes) switch layouts at breakpoints.",
};

export default function InterfaceStudio() {
  const markUsed = useGame((s) => s.useActivity);
  const [theme, setTheme] = useState(0);
  const [font, setFont] = useState<keyof typeof FONTS>("Sora (geometric sans)");
  const [radius, setRadius] = useState(12);
  const [btnStyle, setBtnStyle] = useState<"solid" | "outline" | "ghost">("solid");
  const [cols, setCols] = useState(3);
  const [order, setOrder] = useState<Block[]>(["nav", "hero", "cards", "cta"]);
  const [width, setWidth] = useState<"mobile" | "tablet" | "desktop">("desktop");
  const [concept, setConcept] = useState("theme");
  const [view, setView] = useState<"preview" | "code">("preview");
  const t = THEMES[theme];

  useEffect(() => { markUsed("studio"); }, [markUsed]);

  const effCols = width === "mobile" ? 1 : width === "tablet" ? Math.min(cols, 2) : cols;
  const btn = (label: string) => {
    const base = { borderRadius: radius, padding: "8px 16px", fontWeight: 600, fontSize: 13, cursor: "pointer" } as React.CSSProperties;
    if (btnStyle === "solid") return <button style={{ ...base, background: t.accent, color: t.bg, border: "none" }}>{label}</button>;
    if (btnStyle === "outline") return <button style={{ ...base, background: "transparent", color: t.accent, border: `2px solid ${t.accent}` }}>{label}</button>;
    return <button style={{ ...base, background: `${t.accent}22`, color: t.accent, border: "none" }}>{label}</button>;
  };

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setConcept("order");
  };

  const code = useMemo(() => {
    const comp = { nav: "<Navbar />", hero: "<Hero />", cards: `<CardGrid columns={${cols}} />`, cta: "<CallToAction />" };
    return `:root {
  --bg: ${t.bg};
  --fg: ${t.fg};
  --accent: ${t.accent};
  --radius: ${radius}px;
  --font: ${FONTS[font]};
}
.button { border-radius: var(--radius); ${btnStyle === "solid" ? "background: var(--accent);" : btnStyle === "outline" ? "border: 2px solid var(--accent);" : "background: color-mix(in srgb, var(--accent) 15%, transparent);"} }
.card-grid { display: grid; gap: 12px;
  grid-template-columns: 1fr;               /* mobile first */
}
@media (min-width: 640px)  { .card-grid { grid-template-columns: repeat(${Math.min(cols, 2)}, 1fr); } }
@media (min-width: 1024px) { .card-grid { grid-template-columns: repeat(${cols}, 1fr); } }

// App.tsx — the page is just an ordered list of components
export default function App() {
  return (
    <main>
      ${order.map((b) => comp[b]).join("\n      ")}
    </main>
  );
}`;
  }, [t, radius, font, btnStyle, cols, order]);

  const blocks: Record<Block, JSX.Element> = {
    nav: (
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${t.fg}22` }}>
        <b style={{ color: t.accent }}>◆ Lumen</b>
        <div className="flex gap-3 text-xs opacity-80">{width !== "mobile" ? <><span>Docs</span><span>Pricing</span><span>Blog</span></> : <span>☰</span>}</div>
      </div>
    ),
    hero: (
      <div className="px-4 py-6">
        <div className="text-[22px] font-bold leading-tight">Interfaces that glow.</div>
        <p className="mt-1 text-xs opacity-75">A tiny site you are designing right now.</p>
        <div className="mt-3 flex gap-2">{btn("Get started")}{btn("Learn more")}</div>
      </div>
    ),
    cards: (
      <div className="grid gap-3 px-4 py-3" style={{ gridTemplateColumns: `repeat(${effCols}, 1fr)` }}>
        {["Fast", "Accessible", "Responsive", "Themable", "Composable", "Typed"].slice(0, Math.max(3, cols)).map((c) => (
          <div key={c} className="p-3 text-xs" style={{ borderRadius: radius, background: `${t.fg}10`, border: `1px solid ${t.fg}1a` }}>
            <div style={{ color: t.accent }} className="font-semibold">{c}</div>
            <div className="opacity-70">Component card</div>
          </div>
        ))}
      </div>
    ),
    cta: (
      <div className="m-4 flex items-center justify-between gap-3 p-4" style={{ borderRadius: radius, background: `${t.accent}1f` }}>
        <span className="text-sm font-semibold">Ready to build?</span>{btn("Start")}
      </div>
    ),
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
      <div className="space-y-4 text-sm">
        <fieldset>
          <legend className="label-sm mb-1">Theme tokens</legend>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((th, i) => (
              <button key={th.name} onClick={() => { setTheme(i); setConcept("theme"); }} aria-pressed={theme === i}
                className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs ${theme === i ? "border-cyan-300" : "border-white/15"}`}>
                <span className="h-3 w-3 rounded-full" style={{ background: th.bg, boxShadow: `inset 0 0 0 3px ${th.accent}` }} />{th.name}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="label-sm">Typography</span>
          <select className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5" value={font}
            onChange={(e) => { setFont(e.target.value as keyof typeof FONTS); setConcept("font"); }}>
            {Object.keys(FONTS).map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="label-sm">Corner radius: {radius}px</span>
          <input type="range" min={0} max={28} value={radius} onChange={(e) => { setRadius(+e.target.value); setConcept("radius"); }} className="w-full accent-cyan-300" />
        </label>
        <fieldset>
          <legend className="label-sm mb-1">Button style</legend>
          <div className="flex gap-2">
            {(["solid", "outline", "ghost"] as const).map((b) => (
              <button key={b} aria-pressed={btnStyle === b} onClick={() => { setBtnStyle(b); setConcept("radius"); }}
                className={`rounded-full border px-3 py-1 text-xs capitalize ${btnStyle === b ? "border-cyan-300 text-cyan-200" : "border-white/15"}`}>{b}</button>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="label-sm">Card grid columns: {cols}</span>
          <input type="range" min={1} max={4} value={cols} onChange={(e) => { setCols(+e.target.value); setConcept("layout"); }} className="w-full accent-cyan-300" />
        </label>
        <fieldset>
          <legend className="label-sm mb-1">Component order</legend>
          <ol className="space-y-1">
            {order.map((b, i) => (
              <li key={b} className="flex items-center justify-between rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs">
                <span>{i + 1}. {BLOCK_NAMES[b]}</span>
                <span className="flex gap-1">
                  <button className="kbd" aria-label={`Move ${BLOCK_NAMES[b]} up`} onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                  <button className="kbd" aria-label={`Move ${BLOCK_NAMES[b]} down`} onClick={() => move(i, 1)} disabled={i === order.length - 1}>↓</button>
                </span>
              </li>
            ))}
          </ol>
        </fieldset>
        <fieldset>
          <legend className="label-sm mb-1">Viewport</legend>
          <div className="flex gap-2">
            {(["mobile", "tablet", "desktop"] as const).map((w) => (
              <button key={w} aria-pressed={width === w} onClick={() => { setWidth(w); setConcept("viewport"); }}
                className={`rounded-full border px-3 py-1 text-xs capitalize ${width === w ? "border-cyan-300 text-cyan-200" : "border-white/15"}`}>{w}</button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="min-w-0 space-y-3">
        <div className="rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 p-3 text-sm" aria-live="polite">
          <span className="label-sm !text-fuchsia-300">Concept · {concept}</span>
          <p className="mt-1 text-slate-200">{concepts[concept]}</p>
        </div>
        <div className="flex gap-2">
          <button className={view === "preview" ? "btn-primary" : "btn-ghost"} onClick={() => setView("preview")}>Preview</button>
          <button className={view === "code" ? "btn-primary" : "btn-ghost"} onClick={() => setView("code")}>Generated code</button>
        </div>
        {view === "preview" ? (
          <div className="flex justify-center rounded-xl bg-black/40 p-3">
            <div
              className="overflow-hidden rounded-lg shadow-2xl transition-all duration-500"
              style={{ width: width === "mobile" ? 320 : width === "tablet" ? 520 : "100%", maxWidth: "100%", background: t.bg, color: t.fg, fontFamily: FONTS[font] }}
            >
              {order.map((b) => <div key={b}>{blocks[b]}</div>)}
            </div>
          </div>
        ) : (
          <pre className="scrollbar-thin max-h-[420px] overflow-auto rounded-xl bg-black/60 p-4 font-mono text-[12px] leading-5 text-cyan-100">{code}</pre>
        )}
      </div>
    </div>
  );
}
