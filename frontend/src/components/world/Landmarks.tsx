"use client";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { crystals, interactables, realmById, type Interactable } from "@/data/world";
import { useGame } from "@/store/useGame";

function Marker({ it }: { it: Interactable }) {
  const realm = realmById[it.realm];
  const x = realm.center[0] + it.offset[0], z = realm.center[1] + it.offset[1];
  const top = useRef<THREE.Mesh>(null);
  const near = useGame((s) => s.nearby?.id === it.id);
  useFrame((s) => {
    if (!top.current) return;
    top.current.rotation.y = s.clock.elapsedTime;
    top.current.position.y = 3.3 + Math.sin(s.clock.elapsedTime * 2 + x) * 0.2;
    top.current.scale.setScalar(near ? 1.4 : 1);
  });
  return (
    <group position={[x, 0, z]}>
      {it.kind === "terminal" && (
        <mesh position-y={1.1} rotation-x={-0.3}>
          <boxGeometry args={[1.8, 1.2, 0.3]} />
          <meshStandardMaterial color="#0f172a" emissive={realm.color} emissiveIntensity={0.7} />
        </mesh>
      )}
      {it.kind === "monolith" && (
        <mesh position-y={1.4}>
          <boxGeometry args={[1, 2.8, 0.5]} />
          <meshStandardMaterial color="#0b1022" metalness={0.8} roughness={0.3} emissive={realm.color} emissiveIntensity={0.25} />
        </mesh>
      )}
      {it.kind === "orb" && (
        <mesh position-y={1.4}>
          <sphereGeometry args={[0.9, 24, 24]} />
          <meshStandardMaterial color={realm.accent} emissive={realm.color} emissiveIntensity={1.2} transparent opacity={0.85} />
        </mesh>
      )}
      {it.kind === "screen" && (
        <mesh position-y={1.6}>
          <planeGeometry args={[2.4, 1.6]} />
          <meshBasicMaterial color={realm.color} transparent opacity={0.45} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      )}
      {it.kind === "book" && (
        <mesh position-y={1.3} rotation={[0.4, 0.3, 0]}>
          <boxGeometry args={[1.4, 0.25, 1.8]} />
          <meshStandardMaterial color="#2e1065" emissive={realm.accent} emissiveIntensity={0.5} />
        </mesh>
      )}
      {/* pedestal */}
      <mesh position-y={0.1}>
        <cylinderGeometry args={[1.2, 1.3, 0.2, 12]} />
        <meshStandardMaterial color="#111827" emissive={realm.color} emissiveIntensity={0.3} />
      </mesh>
      {/* beacon marker: visible from afar so landmarks are easy to find */}
      <mesh ref={top} position-y={3.3}>
        <octahedronGeometry args={[0.35, 0]} />
        <meshBasicMaterial color={near ? "#ffffff" : realm.accent} toneMapped={false} />
      </mesh>
      <mesh position-y={6}>
        <cylinderGeometry args={[0.05, 0.05, 6, 4, 1, true]} />
        <meshBasicMaterial color={realm.color} transparent opacity={0.35} toneMapped={false} />
      </mesh>
    </group>
  );
}

function CrystalMesh({ id, pos }: { id: string; pos: [number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const found = useGame((s) => s.crystals.includes(id));
  useFrame((s) => {
    if (!ref.current) return;
    const t = s.clock.elapsedTime;
    ref.current.rotation.y = t * 1.2;
    ref.current.position.y = 1.4 + Math.sin(t * 1.7 + pos[0]) * 0.3;
  });
  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh ref={ref}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial
          color={found ? "#475569" : "#a5f3fc"}
          emissive={found ? "#1e293b" : "#22d3ee"}
          emissiveIntensity={found ? 0.2 : 2}
          transparent
          opacity={found ? 0.4 : 0.95}
          flatShading
        />
      </mesh>
    </group>
  );
}

export function Landmarks() {
  return (
    <>
      {interactables.map((it) => <Marker key={it.id} it={it} />)}
      {crystals.map((c) => <CrystalMesh key={c.id} id={c.id} pos={c.pos} />)}
    </>
  );
}
