"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { forward, initNet, makeData, trainEpoch, type Net } from "@/lib/mlp";
import { useGame } from "@/store/useGame";

const CLASS = ["Void Spore", "Lumen Bloom"];
const COL = ["#fb7185", "#22d3ee"];
type DS = "split" | "circle" | "moons";

export default function AIExperiment() {
  const markUsed = useGame((s) => s.useActivity);
  const [ds, setDs] = useState<DS>("circle");
  const [H, setH] = useState(5);
  const [lr, setLr] = useState(0.8);
  const [epoch, setEpoch] = useState(0);
  const [stats, setStats] = useState({ loss: 0, acc: 0 });
  const [training, setTraining] = useState(false);
  const [probe, setProbe] = useState({ x: 0.1, y: 0.2 });
  const [, force] = useState(0);
  const net = useRef<Net>(initNet(H));
  const canvas = useRef<HTMLCanvasElement>(null);
  const raf = useRef<number | null>(null);
  const data = useMemo(() => makeData(ds), [ds]);

  const draw = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext("2d")!;
    const S = c.width, cells = 40, cs = S / cells;
    for (let i = 0; i < cells; i++)
      for (let j = 0; j < cells; j++) {
        const x = (i + 0.5) / cells * 2 - 1, y = 1 - (j + 0.5) / cells * 2;
        const p = forward(net.current, x, y).p[1];
        g.fillStyle = `rgba(${Math.round(251 * (1 - p) + 34 * p)},${Math.round(113 * (1 - p) + 211 * p)},${Math.round(133 * (1 - p) + 238 * p)},0.28)`;
        g.fillRect(i * cs, j * cs, cs + 1, cs + 1);
      }
    for (const d of data) {
      g.beginPath();
      g.arc((d.x + 1) / 2 * S, (1 - d.y) / 2 * S, 4, 0, Math.PI * 2);
      g.fillStyle = COL[d.label];
      g.fill();
      g.strokeStyle = "#020617";
      g.stroke();
    }
    g.beginPath();
    g.arc((probe.x + 1) / 2 * S, (1 - probe.y) / 2 * S, 9, 0, Math.PI * 2);
    g.strokeStyle = "#fde68a";
    g.lineWidth = 3;
    g.stroke();
    g.lineWidth = 1;
  }, [data, probe]);

  useEffect(() => { draw(); }, [draw, epoch]);

  const reset = useCallback((h = H) => {
    if (raf.current) cancelAnimationFrame(raf.current);
    setTraining(false);
    net.current = initNet(h);
    setEpoch(0);
    setStats({ loss: 0, acc: 0 });
    force((n) => n + 1);
  }, [H]);

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const train = () => {
    markUsed("ai");
    if (training) { if (raf.current) cancelAnimationFrame(raf.current); setTraining(false); return; }
    setTraining(true);
    let left = 300;
    const loop = () => {
      let s = { loss: 0, acc: 0 };
      for (let k = 0; k < 5; k++) s = trainEpoch(net.current, data, lr);
      left -= 5;
      setEpoch((e) => e + 5);
      setStats(s);
      if (left > 0) raf.current = requestAnimationFrame(loop);
      else setTraining(false);
    };
    raf.current = requestAnimationFrame(loop);
  };

  const fp = forward(net.current, probe.x, probe.y);
  const pred = fp.p[1] > 0.5 ? 1 : 0;

  const onCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setProbe({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 });
  };

  // network diagram geometry
  const W = 300, Hh = 210;
  const layerX = [30, 150, 270];
  const ys = (n: number) => Array.from({ length: n }, (_, i) => (Hh / (n + 1)) * (i + 1));
  const inY = ys(2), hY = ys(H), oY = ys(2);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-violet-400/30 bg-violet-500/10 p-3 text-sm">
        <b className="text-violet-200">What's real here:</b> this is a genuine neural network (2 → {H} → 2, tanh + softmax) trained by gradient descent in your browser. <b className="text-violet-200">What's simulated:</b> the data is synthetic. "Glow" and "pulse" are made-up Nexoran features, not a real dataset.
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_1fr]">
        <div className="space-y-3">
          <canvas ref={canvas} width={340} height={340} onPointerDown={onCanvas}
            className="aspect-square w-full cursor-crosshair rounded-xl border border-white/10 bg-black/50"
            aria-label="Decision boundary plot. Click to move the probe specimen." />
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="chip"><span style={{ color: COL[1] }}>●</span> {CLASS[1]}</span>
            <span className="chip"><span style={{ color: COL[0] }}>●</span> {CLASS[0]}</span>
            <span className="chip">x-axis: glow · y-axis: pulse</span>
          </div>
        </div>
        <div className="space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-3">
            <label><span className="label-sm">Dataset</span>
              <select value={ds} onChange={(e) => { setDs(e.target.value as DS); reset(); }} className="mt-1 w-full rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5">
                <option value="split">Linear split</option><option value="circle">Core & halo</option><option value="moons">Twin moons</option>
              </select>
            </label>
            <label><span className="label-sm">Hidden neurons: {H}</span>
              <input type="range" min={1} max={8} value={H} onChange={(e) => { setH(+e.target.value); reset(+e.target.value); }} className="w-full accent-violet-400" />
            </label>
            <label><span className="label-sm">Learning rate: {lr.toFixed(2)}</span>
              <input type="range" min={0.05} max={2} step={0.05} value={lr} onChange={(e) => setLr(+e.target.value)} className="w-full accent-violet-400" />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn-primary !bg-violet-300" onClick={train}>{training ? "❚❚ Pause" : epoch ? "▶ Keep training" : "▶ Train 300 epochs"}</button>
            <button className="btn-ghost" onClick={() => reset()}>Reset weights</button>
            <span className="font-mono text-xs text-slate-300">epoch {epoch} · loss {stats.loss.toFixed(3)} · accuracy {(stats.acc * 100).toFixed(0)}%</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="label-sm">Probe specimen (inference)</div>
              <label className="mt-1 block text-xs">glow {probe.x.toFixed(2)}
                <input type="range" min={-1} max={1} step={0.01} value={probe.x} onChange={(e) => setProbe({ ...probe, x: +e.target.value })} className="w-full accent-amber-300" /></label>
              <label className="block text-xs">pulse {probe.y.toFixed(2)}
                <input type="range" min={-1} max={1} step={0.01} value={probe.y} onChange={(e) => setProbe({ ...probe, y: +e.target.value })} className="w-full accent-amber-300" /></label>
              <div className="mt-2 rounded-lg bg-black/40 p-3" aria-live="polite">
                <div className="text-xs text-slate-400">Prediction</div>
                <div className="font-display text-lg" style={{ color: COL[pred] }}>{CLASS[pred]}</div>
                {[1, 0].map((k) => (
                  <div key={k} className="mt-1 flex items-center gap-2 text-xs">
                    <span className="w-24">{CLASS[k]}</span>
                    <div className="h-2 flex-1 rounded bg-white/10"><div className="h-2 rounded" style={{ width: `${fp.p[k] * 100}%`, background: COL[k] }} /></div>
                    <span className="w-10 text-right font-mono">{(fp.p[k] * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="label-sm">Network layers (live activations)</div>
              <svg viewBox={`0 0 ${W} ${Hh}`} className="mt-1 w-full rounded-lg bg-black/40" role="img" aria-label="Neural network diagram">
                {inY.map((y1, i) => hY.map((y2, j) => {
                  const w = net.current.W1[j][i];
                  return <line key={`a${i}${j}`} x1={layerX[0]} y1={y1} x2={layerX[1]} y2={y2} stroke={w > 0 ? "#22d3ee" : "#fb7185"} strokeOpacity={0.6} strokeWidth={Math.min(4, Math.abs(w) * 1.5) + 0.3} />;
                }))}
                {hY.map((y1, j) => oY.map((y2, k) => {
                  const w = net.current.W2[k][j];
                  return <line key={`b${j}${k}`} x1={layerX[1]} y1={y1} x2={layerX[2]} y2={y2} stroke={w > 0 ? "#22d3ee" : "#fb7185"} strokeOpacity={0.6} strokeWidth={Math.min(4, Math.abs(w) * 1.5) + 0.3} />;
                }))}
                {[probe.x, probe.y].map((v, i) => <circle key={`i${i}`} cx={layerX[0]} cy={inY[i]} r={11} fill={`rgba(253,230,138,${0.2 + Math.abs(v) * 0.8})`} stroke="#fde68a" />)}
                {fp.h.map((a, j) => <circle key={`h${j}`} cx={layerX[1]} cy={hY[j]} r={10} fill={a > 0 ? `rgba(34,211,238,${Math.abs(a)})` : `rgba(251,113,133,${Math.abs(a)})`} stroke="#c4b5fd" />)}
                {fp.p.map((p, k) => <circle key={`o${k}`} cx={layerX[2]} cy={oY[k]} r={12} fill={COL[k]} fillOpacity={p} stroke={COL[k]} />)}
                <text x={layerX[0]} y={Hh - 4} textAnchor="middle" fontSize="10" fill="#94a3b8">input</text>
                <text x={layerX[1]} y={Hh - 4} textAnchor="middle" fontSize="10" fill="#94a3b8">hidden (tanh)</text>
                <text x={layerX[2]} y={Hh - 4} textAnchor="middle" fontSize="10" fill="#94a3b8">softmax</text>
              </svg>
            </div>
          </div>
          <details className="rounded-lg border border-white/10 p-3 text-slate-300">
            <summary className="cursor-pointer text-violet-200">How it works</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              <li><b>Inference:</b> each hidden neuron computes tanh(w₁·glow + w₂·pulse + b). Outputs are turned into probabilities by softmax.</li>
              <li><b>Training:</b> cross-entropy loss measures how wrong the predictions are. Backpropagation computes how each weight affected the loss, and gradient descent nudges every weight downhill.</li>
              <li><b>Try:</b> set 1 hidden neuron on "Core & halo". A single tanh unit can only draw one straight-ish boundary, so it can't separate a ring. Add neurons and it can.</li>
              <li><b>Try:</b> learning rate 2.0. Steps that are too big make the loss bounce around instead of settling.</li>
            </ul>
          </details>
        </div>
      </div>
    </div>
  );
}
