import { rng } from "./rng";

/** A real, tiny multilayer perceptron: 2 inputs → H tanh units → 2 softmax outputs. Full-batch gradient descent. */
export type Net = { H: number; W1: number[][]; b1: number[]; W2: number[][]; b2: number[] };
export type Point = { x: number; y: number; label: 0 | 1 };

export function initNet(H: number, seed = 1): Net {
  const r = rng(seed);
  const g = () => (r() * 2 - 1) * 0.9;
  return {
    H,
    W1: Array.from({ length: H }, () => [g(), g()]),
    b1: Array.from({ length: H }, () => 0),
    W2: Array.from({ length: 2 }, () => Array.from({ length: H }, g)),
    b2: [0, 0],
  };
}

export function forward(n: Net, x: number, y: number) {
  const h = n.W1.map((w, i) => Math.tanh(w[0] * x + w[1] * y + n.b1[i]));
  const z = n.W2.map((w, k) => w.reduce((s, wi, i) => s + wi * h[i], n.b2[k]));
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const sum = e[0] + e[1];
  return { h, p: [e[0] / sum, e[1] / sum] };
}

export function trainEpoch(n: Net, data: Point[], lr: number) {
  const H = n.H;
  const gW1 = n.W1.map(() => [0, 0]), gb1 = new Array(H).fill(0);
  const gW2 = n.W2.map(() => new Array(H).fill(0)), gb2 = [0, 0];
  let loss = 0, correct = 0;
  for (const d of data) {
    const { h, p } = forward(n, d.x, d.y);
    loss += -Math.log(Math.max(p[d.label], 1e-9));
    if ((p[1] > 0.5 ? 1 : 0) === d.label) correct++;
    const dz = [p[0] - (d.label === 0 ? 1 : 0), p[1] - (d.label === 1 ? 1 : 0)];
    for (let k = 0; k < 2; k++) {
      gb2[k] += dz[k];
      for (let i = 0; i < H; i++) gW2[k][i] += dz[k] * h[i];
    }
    for (let i = 0; i < H; i++) {
      const dh = (dz[0] * n.W2[0][i] + dz[1] * n.W2[1][i]) * (1 - h[i] * h[i]);
      gb1[i] += dh;
      gW1[i][0] += dh * d.x;
      gW1[i][1] += dh * d.y;
    }
  }
  const N = data.length;
  for (let i = 0; i < H; i++) {
    n.W1[i][0] -= (lr * gW1[i][0]) / N;
    n.W1[i][1] -= (lr * gW1[i][1]) / N;
    n.b1[i] -= (lr * gb1[i]) / N;
  }
  for (let k = 0; k < 2; k++) {
    n.b2[k] -= (lr * gb2[k]) / N;
    for (let i = 0; i < H; i++) n.W2[k][i] -= (lr * gW2[k][i]) / N;
  }
  return { loss: loss / N, acc: correct / N };
}

/** Synthetic datasets in [-1, 1]². Deterministic. */
export function makeData(kind: "split" | "circle" | "moons", seed = 4, n = 120): Point[] {
  const r = rng(seed);
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) {
    const label = (i % 2) as 0 | 1;
    let x = 0, y = 0;
    if (kind === "split") {
      x = (r() * 2 - 1) * 0.9; y = (r() * 2 - 1) * 0.9;
      const l = y > 0.6 * x + (r() - 0.5) * 0.25 ? 1 : 0;
      pts.push({ x, y, label: l as 0 | 1 });
      continue;
    }
    if (kind === "circle") {
      const a = r() * Math.PI * 2;
      const rad = label ? 0.15 + r() * 0.3 : 0.6 + r() * 0.3;
      x = Math.cos(a) * rad; y = Math.sin(a) * rad;
    } else {
      const a = r() * Math.PI;
      if (label) { x = Math.cos(a) * 0.6 - 0.3; y = Math.sin(a) * 0.6 - 0.15; }
      else { x = 0.3 - Math.cos(a) * 0.6; y = 0.15 - Math.sin(a) * 0.6; }
      x += (r() - 0.5) * 0.15; y += (r() - 0.5) * 0.15;
    }
    pts.push({ x, y, label });
  }
  return pts;
}
