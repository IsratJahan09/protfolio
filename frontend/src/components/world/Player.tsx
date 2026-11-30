"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { input, moveVector } from "@/lib/input";
import { moveWithCollision, realmAt } from "@/lib/physics";
import { crystals, interactables, realmById } from "@/data/world";
import { useGame } from "@/store/useGame";

const INTERACT_RANGE = 3.6;
const points = [
  ...interactables.map((i) => {
    const c = realmById[i.realm].center;
    return { id: i.id, label: i.label, panel: i.panel, x: c[0] + i.offset[0], z: c[1] + i.offset[1] };
  }),
  ...crystals.map((c) => ({ id: c.id, label: `Memory Crystal: ${c.title}`, crystal: c.id, x: c.pos[0], z: c.pos[1] })),
];

export function Player() {
  const body = useRef<THREE.Group>(null);
  const nyra = useRef<THREE.Group>(null);
  const ghosts = useRef<THREE.Group>(null);
  const hist = useRef<THREE.Vector3[]>(Array.from({ length: 8 }, () => new THREE.Vector3(0, 1.3, 12)));
  const { camera } = useThree();
  const st = useRef({
    x: 0, z: 12, y: 0, vy: 0, yaw: 0, pitch: 0.32, grounded: true, intro: 0, posTimer: 0,
    camPos: new THREE.Vector3(0, 60, 80),
  });
  const teleport = useGame((s) => s.teleport);
  const reducedMotion = useGame((s) => s.reducedMotion);
  const nyraEnabled = useGame((s) => s.nyraEnabled);

  useEffect(() => {
    if (!teleport) return;
    const s = st.current;
    // land just in front of the realm centrepiece, facing it
    const len = Math.hypot(teleport.x, teleport.z) || 1;
    const back = teleport.x === 0 && teleport.z === 0 ? 0 : 11;
    s.x = teleport.x - (teleport.x / len) * back;
    s.z = teleport.z - (teleport.z / len) * back;
    s.yaw = Math.atan2(-(teleport.x - s.x), -(teleport.z - s.z)) || 0;
    if (back === 0) { s.z = 12; s.yaw = 0; }
    s.camPos.set(s.x, 30, s.z + 30);
  }, [teleport]);

  useEffect(() => { if (reducedMotion) st.current.intro = 1; }, [reducedMotion]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const g = useGame.getState();
    const blocked = !!(g.panel || g.paused || g.mapOpen || g.journalOpen || g.crystalView);
    s.intro = Math.min(1, s.intro + dt / 2.8);

    // look
    s.yaw -= input.look.dx * 0.0045;
    s.pitch = THREE.MathUtils.clamp(s.pitch + input.look.dy * 0.003 * (g.invertY ? -1 : 1), 0.05, 1.15);
    input.look.dx = 0; input.look.dy = 0;

    if (!blocked && s.intro > 0.6) {
      const { f, s: strafe } = moveVector();
      const boost = input.keys.has("ShiftLeft") || input.keys.has("ShiftRight") || input.boost;
      const speed = boost ? 17 : 8.5;
      const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
      const rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw);
      const dx = (fx * f + rx * strafe) * speed * dt;
      const dz = (fz * f + rz * strafe) * speed * dt;
      [s.x, s.z] = moveWithCollision(s.x, s.z, dx, dz);
      if (input.jump && s.grounded) { s.vy = 9.5; s.grounded = false; }
    }
    input.jump = false;
    s.vy -= 26 * dt;
    s.y += s.vy * dt;
    if (s.y <= 0) { s.y = 0; s.vy = 0; s.grounded = true; }

    const t = state.clock.elapsedTime;
    const hover = 1.3 + (reducedMotion ? 0 : Math.sin(t * 2.2) * 0.12);
    if (body.current) body.current.position.set(s.x, s.y + hover, s.z);
    // light trail: ghosts follow recent positions
    const h = hist.current;
    h.unshift(h.pop()!.set(s.x, s.y + hover, s.z));
    ghosts.current?.children.forEach((c, i) => {
      const p = h[Math.min(h.length - 1, i + 1)];
      c.position.copy(p);
      c.scale.setScalar(0.38 * (1 - i / 9));
    });

    // camera: smooth third-person orbit (with an intro swoop from the sky)
    const dist = 10;
    const target = new THREE.Vector3(s.x, s.y + hover + 1, s.z);
    const desired = new THREE.Vector3(
      s.x + Math.sin(s.yaw) * Math.cos(s.pitch) * dist,
      s.y + hover + 1 + Math.sin(s.pitch) * dist,
      s.z + Math.cos(s.yaw) * Math.cos(s.pitch) * dist
    );
    const ease = s.intro < 1 ? 1 - Math.pow(1 - s.intro, 3) : 1;
    const k = s.intro < 1 ? 0.02 + ease * 0.08 : 1 - Math.pow(0.0008, dt);
    s.camPos.lerp(desired, reducedMotion ? 1 : k);
    camera.position.copy(s.camPos);
    camera.lookAt(target);

    // NYRA orbits the wisp
    if (nyra.current) {
      nyra.current.visible = nyraEnabled;
      const a = t * 0.9;
      nyra.current.position.lerp(new THREE.Vector3(s.x + Math.cos(a) * 1.8, s.y + hover + 1.1 + Math.sin(t * 1.6) * 0.3, s.z + Math.sin(a) * 1.8), 0.12);
    }

    // proximity: nearest interactable or crystal
    let best: (typeof points)[number] | null = null, bd = INTERACT_RANGE;
    for (const p of points) {
      const d = Math.hypot(p.x - s.x, p.z - s.z);
      if (d < bd) { bd = d; best = p; }
    }
    if (best && "crystal" in best && best.crystal && g.crystals.includes(best.crystal)) best = null;
    g.setNearby(best ? { id: best.id, label: best.label, panel: "panel" in best ? best.panel : undefined, crystal: "crystal" in best ? best.crystal : undefined } : null);

    const r = realmAt(s.x, s.z);
    if (r) g.enterRealm(r.id, r.name, r.subtitle);

    s.posTimer += dt;
    if (s.posTimer > 0.25) { s.posTimer = 0; g.setPlayerPos(s.x, s.z); }
  });

  return (
    <>
      <group ref={body}>
        <mesh>
          <sphereGeometry args={[0.45, 24, 24]} />
          <meshBasicMaterial color="#e0f7ff" toneMapped={false} />
        </mesh>
        <mesh scale={0.85}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.4} toneMapped={false} />
        </mesh>
        <pointLight color="#67e8f9" intensity={25} distance={14} />
      </group>
      <group ref={ghosts}>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.35 * (1 - i / 7)} toneMapped={false} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <group ref={nyra}>
        <mesh>
          <octahedronGeometry args={[0.22, 0]} />
          <meshBasicMaterial color="#f0abfc" toneMapped={false} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.38, 0.03, 6, 24]} />
          <meshBasicMaterial color="#e879f9" toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}
