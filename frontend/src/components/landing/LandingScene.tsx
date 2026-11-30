"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Motes, Planet, Sky } from "@/components/world/Environment";
import { rng } from "@/lib/rng";

function cloudTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(160,190,255,0.55)");
  grd.addColorStop(0.5, "rgba(120,90,220,0.18)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function Clouds() {
  const tex = useMemo(() => cloudTexture(), []);
  const ref = useRef<THREE.Group>(null);
  const items = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 26 }, () => ({ x: (r() - 0.5) * 300, y: -20 + r() * 50, z: -60 - r() * 260, s: 40 + r() * 90 }));
  }, []);
  useFrame((_, dt) => ref.current?.children.forEach((c, i) => { c.position.x += dt * (1 + (i % 3)); if (c.position.x > 170) c.position.x = -170; }));
  return (
    <group ref={ref}>
      {items.map((it, i) => (
        <sprite key={i} position={[it.x, it.y, it.z]} scale={[it.s, it.s * 0.5, 1]}>
          <spriteMaterial map={tex} transparent depthWrite={false} opacity={0.6} />
        </sprite>
      ))}
    </group>
  );
}

function FloatingIslands() {
  const ref = useRef<THREE.Group>(null);
  const items = useMemo(() => {
    const r = rng(9);
    const colors = ["#f5b942", "#e040fb", "#22c55e", "#8b5cf6", "#38bdf8", "#3b82f6"];
    return Array.from({ length: 14 }, (_, i) => ({
      x: (r() - 0.5) * 160, y: -10 + r() * 45, z: -30 - r() * 150, s: 3 + r() * 9, c: colors[i % colors.length], ph: r() * 6,
    }));
  }, []);
  useFrame((s) => {
    ref.current?.children.forEach((c, i) => {
      if (!items[i]) return;
      c.position.y = items[i].y + Math.sin(s.clock.elapsedTime * 0.4 + items[i].ph) * 2;
      c.rotation.y += 0.001;
    });
  });
  return (
    <group ref={ref}>
      {items.map((it, i) => (
        <group key={i} position={[it.x, it.y, it.z]} scale={it.s}>
          <mesh rotation-x={Math.PI} position-y={-0.6}>
            <coneGeometry args={[1, 1.4, 7, 2]} />
            <meshStandardMaterial color="#141c38" flatShading />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.01}>
            <circleGeometry args={[1, 24]} />
            <meshStandardMaterial color="#0d1326" />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
            <ringGeometry args={[0.92, 1, 32]} />
            <meshBasicMaterial color={it.c} toneMapped={false} />
          </mesh>
          <mesh position-y={0.8}>
            <coneGeometry args={[0.12, 1.6, 5]} />
            <meshBasicMaterial color={it.c} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* a giant ringed megastructure */}
      <group position={[70, 25, -160]}>
        <mesh rotation={[1.1, 0.4, 0]}>
          <torusGeometry args={[26, 0.8, 8, 120]} />
          <meshBasicMaterial color="#67e8f9" toneMapped={false} />
        </mesh>
        <mesh rotation={[1.4, -0.3, 0.5]}>
          <torusGeometry args={[20, 0.4, 8, 100]} />
          <meshBasicMaterial color="#c084fc" toneMapped={false} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[5, 0]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.5} flatShading />
        </mesh>
      </group>
    </group>
  );
}

function CameraRig({ diving, reduced, onReady }: { diving: boolean; reduced: boolean; onReady: () => void }) {
  const { camera } = useThree();
  const t0 = useRef<number | null>(null);
  const first = useRef(false);
  useFrame((s) => {
    if (!first.current) { first.current = true; onReady(); }
    const t = s.clock.elapsedTime;
    if (!diving) {
      const a = reduced ? 0 : t * 0.03;
      camera.position.set(Math.sin(a) * 20, 8 + Math.sin(t * 0.2) * (reduced ? 0 : 2), 60 + Math.cos(a) * 6);
      camera.lookAt(-60, 30, -300);
    } else {
      if (t0.current === null) t0.current = t;
      const p = Math.min(1, (t - t0.current) / 1.8);
      const e = p * p * p;
      camera.position.lerp(new THREE.Vector3(-200, 100, -330), reduced ? 1 : 0.02 + e * 0.15);
      camera.lookAt(-260, 120, -520);
      (camera as THREE.PerspectiveCamera).fov = 55 + e * 40;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

export default function LandingScene({ diving, reduced, low, onReady }: { diving: boolean; reduced: boolean; low: boolean; onReady: () => void }) {
  useEffect(() => () => undefined, []);
  return (
    <Canvas dpr={low ? [0.75, 1] : [1, 1.5]} camera={{ fov: 55, position: [0, 8, 60], far: 2000 }} gl={{ antialias: !low }}>
      <color attach="background" args={["#02030a"]} />
      <ambientLight intensity={0.4} color="#8aa4ff" />
      <directionalLight position={[-60, 80, 40]} intensity={1} color="#c7d2fe" />
      <Sky />
      <Stars radius={500} depth={120} count={low ? 2000 : 6000} factor={6} fade speed={0.5} />
      <Planet position={[-60, 30, -300]} scale={120} />
      <Clouds />
      <FloatingIslands />
      <Motes count={low ? 300 : 900} spread={90} color="#a5b4fc" />
      <CameraRig diving={diving} reduced={reduced} onReady={onReady} />
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={1.1} luminanceThreshold={0.3} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
