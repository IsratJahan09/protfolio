"use client";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { bridges, realms, type Realm } from "@/data/world";
import { rng } from "@/lib/rng";
import { isWalkable } from "@/lib/physics";

const tmp = new THREE.Object3D();
const tmpColor = new THREE.Color();

function Island({ realm }: { realm: Realm }) {
  const [x, z] = realm.center;
  const rimRef = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const m = rimRef.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = 0.55 + Math.sin(s.clock.elapsedTime * 1.5 + x) * 0.25;
  });
  const isPit = realm.id === "undercore";
  return (
    <group position={[x, 0, z]}>
      {/* top surface */}
      {isPit ? (
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <ringGeometry args={[4.2, realm.radius, 64, 1]} />
          <meshStandardMaterial color="#0b1f17" roughness={0.9} metalness={0.2} />
        </mesh>
      ) : (
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <circleGeometry args={[realm.radius, 64]} />
          <meshStandardMaterial color={realm.id === "nexus" ? "#0b1530" : "#0d1326"} roughness={0.85} metalness={0.15} />
        </mesh>
      )}
      {/* rune circle */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <ringGeometry args={[realm.radius * 0.55, realm.radius * 0.57, 64]} />
        <meshBasicMaterial color={realm.color} transparent opacity={0.35} toneMapped={false} />
      </mesh>
      {/* glowing rim */}
      <mesh ref={rimRef} rotation-x={-Math.PI / 2} position-y={0.03}>
        <ringGeometry args={[realm.radius - 0.35, realm.radius, 96]} />
        <meshBasicMaterial color={realm.color} transparent opacity={0.7} toneMapped={false} />
      </mesh>
      {/* rocky underside */}
      <mesh position-y={-realm.radius * 0.6} rotation-x={Math.PI}>
        <coneGeometry args={[realm.radius, realm.radius * 1.2, 9, 3]} />
        <meshStandardMaterial color="#121a33" flatShading roughness={1} />
      </mesh>
      {/* glowing veins on underside */}
      <mesh position-y={-realm.radius * 0.6} rotation-x={Math.PI} scale={1.01}>
        <coneGeometry args={[realm.radius, realm.radius * 1.2, 9, 3]} />
        <meshBasicMaterial color={realm.color} wireframe transparent opacity={0.12} toneMapped={false} />
      </mesh>
      {realm.id !== "nexus" && (
        <Html position={[0, 17, 0]} center distanceFactor={55} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div className="realm-label" style={{ color: realm.accent, borderColor: realm.color }}>
            <div className="font-display text-[22px] tracking-[0.3em] whitespace-nowrap">{realm.name.toUpperCase()}</div>
            <div className="text-[12px] opacity-80 whitespace-nowrap">{realm.subtitle}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

function Bridges() {
  return (
    <>
      {bridges.map((b) => {
        const dx = b.to[0] - b.from[0], dz = b.to[1] - b.from[1];
        const len = Math.hypot(dx, dz);
        const ang = Math.atan2(dx, dz);
        const realm = realms.find((r) => r.id === b.id)!;
        return (
          <group key={b.id} position={[(b.from[0] + b.to[0]) / 2, -0.05, (b.from[1] + b.to[1]) / 2]} rotation-y={ang}>
            <mesh>
              <boxGeometry args={[b.width, 0.25, len]} />
              <meshStandardMaterial color="#0a1a3a" transparent opacity={0.85} roughness={0.3} metalness={0.6} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * (b.width / 2), 0.2, 0]}>
                <boxGeometry args={[0.12, 0.12, len]} />
                <meshBasicMaterial color={realm.color} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
}

/** Lumen packets travelling along bridges: the visible "requests" of Nexora. */
function Packets({ perBridge = 5 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = bridges.length * perBridge;
  const seeds = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: count }, () => ({ off: r(), speed: 0.05 + r() * 0.06, lane: (r() - 0.5) * 2.4 }));
  }, [count]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    bridges.forEach((b, bi) => {
      const c = realms.find((r) => r.id === b.id)!.color;
      for (let k = 0; k < perBridge; k++) ref.current!.setColorAt(bi * perBridge + k, tmpColor.set(c));
    });
    ref.current.instanceColor!.needsUpdate = true;
  }, [perBridge]);
  useFrame((s) => {
    if (!ref.current) return;
    const t = s.clock.elapsedTime;
    bridges.forEach((b, bi) => {
      const dx = b.to[0] - b.from[0], dz = b.to[1] - b.from[1];
      const len = Math.hypot(dx, dz);
      const nx = -dz / len, nz = dx / len;
      for (let k = 0; k < perBridge; k++) {
        const i = bi * perBridge + k;
        const sd = seeds[i];
        let p = (sd.off + t * sd.speed) % 1;
        if (k % 2) p = 1 - p; // requests out, responses back
        tmp.position.set(b.from[0] + dx * p + nx * sd.lane, 0.9 + Math.sin(t * 3 + i) * 0.15, b.from[1] + dz * p + nz * sd.lane);
        tmp.scale.setScalar(0.28);
        tmp.updateMatrix();
        ref.current!.setMatrixAt(i, tmp.matrix);
      }
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

/** Bioluminescent flora scattered across islands (instanced: one draw call each). */
function Flora({ count = 380 }) {
  const stems = useRef<THREE.InstancedMesh>(null);
  const bulbs = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const r = rng(11);
    const out: { x: number; z: number; h: number; c: string; ph: number }[] = [];
    let guard = 0;
    while (out.length < count && guard++ < count * 20) {
      const realm = realms[Math.floor(r() * realms.length)];
      const a = r() * Math.PI * 2;
      const d = realm.radius * (0.62 + r() * 0.33);
      const x = realm.center[0] + Math.cos(a) * d, z = realm.center[1] + Math.sin(a) * d;
      if (!isWalkable(x, z)) continue;
      out.push({ x, z, h: 0.6 + r() * 1.6, c: r() > 0.5 ? realm.color : realm.accent, ph: r() * 6 });
    }
    return out;
  }, [count]);
  useLayoutEffect(() => {
    items.forEach((it, i) => {
      tmp.position.set(it.x, it.h / 2, it.z);
      tmp.scale.set(1, it.h, 1);
      tmp.updateMatrix();
      stems.current!.setMatrixAt(i, tmp.matrix);
      bulbs.current!.setColorAt(i, tmpColor.set(it.c));
    });
    stems.current!.instanceMatrix.needsUpdate = true;
    bulbs.current!.instanceColor!.needsUpdate = true;
  }, [items]);
  useFrame((s) => {
    if (!bulbs.current) return;
    const t = s.clock.elapsedTime;
    items.forEach((it, i) => {
      tmp.position.set(it.x, it.h + 0.15 + Math.sin(t * 1.2 + it.ph) * 0.08, it.z);
      tmp.scale.setScalar(0.16 + (Math.sin(t * 2 + it.ph) + 1) * 0.05);
      tmp.updateMatrix();
      bulbs.current!.setMatrixAt(i, tmp.matrix);
    });
    bulbs.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={stems} args={[undefined, undefined, items.length]}>
        <cylinderGeometry args={[0.03, 0.06, 1, 4]} />
        <meshStandardMaterial color="#1e3a5f" emissive="#0e7490" emissiveIntensity={0.4} />
      </instancedMesh>
      <instancedMesh ref={bulbs} args={[undefined, undefined, items.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </>
  );
}

/* ───────── Realm centrepieces: each realm's visual identity ───────── */

function NexusGates() {
  const beacon = useRef<THREE.Mesh>(null);
  useFrame((s) => { if (beacon.current) beacon.current.rotation.y = s.clock.elapsedTime * 0.5; });
  return (
    <group>
      <mesh position-y={30} >
        <cylinderGeometry args={[0.6, 1.6, 60, 16, 1, true]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={beacon} position-y={2.2}>
        <octahedronGeometry args={[1.6, 0]} />
        <meshStandardMaterial color="#93c5fd" emissive="#3b82f6" emissiveIntensity={2.5} flatShading />
      </mesh>
      <mesh position-y={0.4}>
        <cylinderGeometry args={[2, 2.4, 0.8, 6]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
      </mesh>
      {realms.filter((r) => r.id !== "nexus").map((r) => {
        const ang = Math.atan2(r.center[0], r.center[1]);
        const d = 15;
        return (
          <group key={r.id} position={[Math.sin(ang) * d, 0, Math.cos(ang) * d]} rotation-y={ang}>
            <mesh position-y={0}>
              <torusGeometry args={[3.4, 0.25, 8, 40, Math.PI]} />
              <meshBasicMaterial color={r.color} toneMapped={false} />
            </mesh>
            <mesh position-y={1.6}>
              <planeGeometry args={[6.4, 3.4]} />
              <meshBasicMaterial color={r.color} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function OriginSpire() {
  const rings = useRef<THREE.Group>(null);
  useFrame((s) => {
    rings.current?.children.forEach((c, i) => {
      c.rotation.z = s.clock.elapsedTime * (0.2 + i * 0.07) * (i % 2 ? -1 : 1);
      c.rotation.x = Math.PI / 2 + Math.sin(s.clock.elapsedTime * 0.3 + i) * 0.15;
    });
  });
  return (
    <group>
      <mesh position-y={9}>
        <coneGeometry args={[2.6, 18, 7, 1]} />
        <meshStandardMaterial color="#1c1408" metalness={0.9} roughness={0.25} emissive="#f5b942" emissiveIntensity={0.15} flatShading />
      </mesh>
      <mesh position-y={18.8}>
        <icosahedronGeometry args={[1.1, 0]} />
        <meshBasicMaterial color="#fde68a" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 19, 0]} color="#fbbf24" intensity={60} distance={40} />
      <group ref={rings}>
        {[3, 5, 7, 9, 11, 13, 15].map((h, i) => (
          <mesh key={h} position-y={h}>
            <torusGeometry args={[4.5 - i * 0.4, 0.07, 6, 48]} />
            <meshBasicMaterial color={i % 2 ? "#fde68a" : "#f5b942"} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PrismAtelier() {
  const g = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  useFrame((s, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.15;
    if (core.current) { core.current.rotation.x += dt * 0.4; core.current.rotation.y += dt * 0.6; }
  });
  const colors = ["#e040fb", "#67e8f9", "#a78bfa", "#f472b6", "#22d3ee", "#c084fc"];
  return (
    <group>
      <mesh ref={core} position-y={5}>
        <icosahedronGeometry args={[2.2, 0]} />
        <meshStandardMaterial color="#fdf4ff" emissive="#e040fb" emissiveIntensity={1.2} flatShading transparent opacity={0.85} />
      </mesh>
      <pointLight position={[0, 5, 0]} color="#e040fb" intensity={50} distance={35} />
      <group ref={g}>
        {colors.map((c, i) => {
          const a = (i / colors.length) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 6, 4 + (i % 2) * 2, Math.sin(a) * 6]} rotation-y={-a + Math.PI / 2}>
              <planeGeometry args={[3, 4.2]} />
              <meshBasicMaterial color={c} transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function Undercore() {
  const strips = useRef<THREE.InstancedMesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const N = 10;
  useLayoutEffect(() => {
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      tmp.position.set(Math.cos(a) * 8.5, 2.2, Math.sin(a) * 8.5);
      tmp.rotation.set(0, -a, 0);
      tmp.scale.set(1, 1, 1);
      tmp.updateMatrix();
      strips.current!.setMatrixAt(i, tmp.matrix);
    }
    strips.current!.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame((s) => {
    if (!strips.current) return;
    const t = s.clock.elapsedTime;
    for (let i = 0; i < N; i++) strips.current.setColorAt(i, tmpColor.set(Math.sin(t * 4 + i * 1.7) > 0.2 ? "#22c55e" : "#fbbf24"));
    strips.current.instanceColor!.needsUpdate = true;
    if (core.current) core.current.scale.setScalar(2.4 + Math.sin(t * 2) * 0.25);
  });
  return (
    <group>
      {Array.from({ length: N }).map((_, i) => {
        const a = (i / N) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 9, 2.2, Math.sin(a) * 9]} rotation-y={-a}>
            <boxGeometry args={[1.4, 4.4, 1.4]} />
            <meshStandardMaterial color="#0d2a1f" metalness={0.6} roughness={0.4} emissive="#064e3b" emissiveIntensity={0.35} />
          </mesh>
        );
      })}
      <instancedMesh ref={strips} args={[undefined, undefined, N]}>
        <boxGeometry args={[0.12, 3.8, 1.45]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* the pit and the glowing core below */}
      <mesh position-y={-0.5} >
        <cylinderGeometry args={[4.2, 4.2, 1, 32, 1, true]} />
        <meshStandardMaterial color="#052e16" side={THREE.DoubleSide} emissive="#16a34a" emissiveIntensity={0.3} />
      </mesh>
      <mesh ref={core} position-y={-7}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial color="#4ade80" toneMapped={false} />
      </mesh>
      <pointLight position={[0, -3, 0]} color="#22c55e" intensity={80} distance={30} />
      <mesh position-y={2} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[4.4, 4.6, 48]} />
        <meshBasicMaterial color="#fbbf24" toneMapped={false} />
      </mesh>
    </group>
  );
}

function SynapseForest() {
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const { nodes, lineGeo } = useMemo(() => {
    const r = rng(21);
    const layers = [4, 6, 6, 3];
    const nodes: THREE.Vector3[][] = layers.map((n, li) =>
      Array.from({ length: n }, (_, k) => new THREE.Vector3((li - 1.5) * 3.2, 2.5 + (k - (n - 1) / 2) * 1.6, (r() - 0.5) * 2))
    );
    const pos: number[] = [];
    for (let l = 0; l < nodes.length - 1; l++)
      for (const a of nodes[l]) for (const b of nodes[l + 1]) pos.push(a.x, a.y + 4, a.z, b.x, b.y + 4, b.z);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return { nodes: nodes.flat(), lineGeo };
  }, []);
  useFrame((s) => {
    if (!nodesRef.current) return;
    const t = s.clock.elapsedTime;
    nodes.forEach((n, i) => {
      tmp.position.set(n.x, n.y + 4, n.z);
      tmp.scale.setScalar(0.35 + Math.max(0, Math.sin(t * 2 - n.x * 0.6)) * 0.25);
      tmp.updateMatrix();
      nodesRef.current!.setMatrixAt(i, tmp.matrix);
      nodesRef.current!.setColorAt(i, tmpColor.setHSL(0.72 + Math.sin(t - n.x) * 0.05, 0.9, 0.65));
    });
    nodesRef.current.instanceMatrix.needsUpdate = true;
    nodesRef.current.instanceColor!.needsUpdate = true;
  });
  return (
    <group>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#8b5cf6" transparent opacity={0.35} toneMapped={false} />
      </lineSegments>
      <instancedMesh ref={nodesRef} args={[undefined, undefined, nodes.length]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* tree trunks */}
      {[-3, 3].map((x) => (
        <mesh key={x} position={[x, 2.5, 0]}>
          <cylinderGeometry args={[0.25, 0.6, 5, 6]} />
          <meshStandardMaterial color="#1e1035" emissive="#6d28d9" emissiveIntensity={0.4} flatShading />
        </mesh>
      ))}
      <pointLight position={[0, 7, 0]} color="#8b5cf6" intensity={60} distance={35} />
    </group>
  );
}

function MemoryVault() {
  const g = useRef<THREE.Group>(null);
  useFrame((s) => {
    g.current?.children.forEach((c, i) => {
      c.position.y = 3 + i * 0.4 + Math.sin(s.clock.elapsedTime + i) * 0.5;
      c.rotation.y = s.clock.elapsedTime * 0.3 + i;
    });
  });
  return (
    <group>
      <mesh position-y={4}>
        <octahedronGeometry args={[2.5, 0]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.4} transparent opacity={0.9} flatShading />
      </mesh>
      <pointLight position={[0, 5, 0]} color="#38bdf8" intensity={60} distance={35} />
      <group ref={g}>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 7, 3, Math.sin(a) * 7]}>
              <boxGeometry args={[0.9, 1.2, 0.2]} />
              <meshStandardMaterial color="#0c4a6e" emissive="#7dd3fc" emissiveIntensity={0.6} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

const centrepieces: Record<string, () => JSX.Element> = {
  nexus: NexusGates, origin: OriginSpire, prism: PrismAtelier, undercore: Undercore, synapse: SynapseForest, vault: MemoryVault,
};

export function Archipelago({ low }: { low: boolean }) {
  return (
    <group>
      {realms.map((r) => {
        const C = centrepieces[r.id];
        return (
          <group key={r.id}>
            <Island realm={r} />
            <group position={[r.center[0], 0, r.center[1]]}><C /></group>
          </group>
        );
      })}
      <Bridges />
      <Packets perBridge={low ? 3 : 6} />
      <Flora count={low ? 150 : 420} />
    </group>
  );
}
