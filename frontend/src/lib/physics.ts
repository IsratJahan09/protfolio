import { bridges, interactables, realmById, realms } from "@/data/world";

/** Lightweight 2D (x/z) collision. The world is a union of island discs and bridge capsules. */
const PAD = 1.2; // keep the wisp's body inside the edge

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  const cx = ax + t * dx, cz = az + t * dz;
  return Math.hypot(px - cx, pz - cz);
}

export function isWalkable(x: number, z: number) {
  for (const r of realms) {
    if (Math.hypot(x - r.center[0], z - r.center[1]) < r.radius - PAD) return true;
  }
  for (const b of bridges) {
    if (distToSegment(x, z, b.from[0], b.from[1], b.to[0], b.to[1]) < b.width / 2 - 0.4) return true;
  }
  return false;
}

/** Solid round obstacles: landmarks + realm centrepieces. */
export const obstacles: { x: number; z: number; r: number }[] = [
  ...interactables.map((i) => {
    const c = realmById[i.realm].center;
    return { x: c[0] + i.offset[0], z: c[1] + i.offset[1], r: 1.3 };
  }),
  ...realms.map((r) => ({ x: r.center[0], z: r.center[1], r: r.id === "nexus" ? 2.2 : r.id === "undercore" ? 4.6 : 3.2 })),
];

/** Move from (x,z) by (dx,dz) with wall sliding and obstacle push-out. */
export function moveWithCollision(x: number, z: number, dx: number, dz: number): [number, number] {
  let nx = x + dx, nz = z + dz;
  if (!isWalkable(nx, nz)) {
    if (isWalkable(x + dx, z)) { nx = x + dx; nz = z; }
    else if (isWalkable(x, z + dz)) { nx = x; nz = z + dz; }
    else { nx = x; nz = z; }
  }
  for (const o of obstacles) {
    const ddx = nx - o.x, ddz = nz - o.z;
    const d = Math.hypot(ddx, ddz);
    const min = o.r + 0.8;
    if (d < min && d > 0.0001) {
      // push out radially, plus a small tangential nudge so you slide around instead of sticking
      const tx = -ddz / d, tz = ddx / d;
      const side = tx * dx + tz * dz >= 0 ? 1 : -1;
      const px = o.x + (ddx / d) * min + tx * side * 0.05, pz = o.z + (ddz / d) * min + tz * side * 0.05;
      if (isWalkable(px, pz)) { nx = px; nz = pz; } else { nx = x; nz = z; }
    }
  }
  return [nx, nz];
}

export function realmAt(x: number, z: number) {
  for (const r of realms) if (Math.hypot(x - r.center[0], z - r.center[1]) < r.radius) return r;
  return null;
}
