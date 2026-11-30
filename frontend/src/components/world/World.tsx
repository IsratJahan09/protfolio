"use client";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { Suspense, useRef } from "react";
import { Backdrop } from "./Environment";
import { Archipelago } from "./Islands";
import { Landmarks } from "./Landmarks";
import { Player } from "./Player";
import { input } from "@/lib/input";
import { useGame } from "@/store/useGame";

export default function World() {
  const quality = useGame((s) => s.quality);
  const low = quality === "low";
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  return (
    <div
      className="absolute inset-0 touch-none"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).tagName !== "CANVAS") return;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        input.look.dx += e.clientX - d.x;
        input.look.dy += e.clientY - d.y;
        d.x = e.clientX; d.y = e.clientY;
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      aria-label="3D world of Nexora. Drag to look around; use W A S D or the joystick to move."
      role="application"
    >
      <Canvas
        dpr={low ? [0.75, 1] : [1, 1.75]}
        gl={{ antialias: !low, powerPreference: "high-performance" }}
        camera={{ fov: 60, near: 0.1, far: 2000, position: [0, 60, 80] }}
      >
        <color attach="background" args={["#02030a"]} />
        <fog attach="fog" args={["#050a1f", 70, 260]} />
        <ambientLight intensity={0.35} color="#8aa4ff" />
        <hemisphereLight args={["#6d8cff", "#120a2a", 0.6]} />
        <directionalLight position={[-60, 80, 40]} intensity={0.8} color="#c7d2fe" />
        <Suspense fallback={null}>
          <Backdrop low={low} />
          <Archipelago low={low} />
          <Landmarks />
          <Player />
        </Suspense>
        <AdaptiveDpr pixelated />
        {!low && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={0.9} luminanceThreshold={0.35} luminanceSmoothing={0.3} mipmapBlur />
            <Vignette eskil={false} offset={0.25} darkness={0.75} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
