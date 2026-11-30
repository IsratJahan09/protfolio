"use client";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { rng } from "@/lib/rng";

const skyVert = `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const skyFrag = `
varying vec3 vPos;
uniform float uTime;
void main(){
  vec3 d = normalize(vPos);
  float h = d.y;
  vec3 top = vec3(0.01,0.015,0.06);
  vec3 mid = vec3(0.05,0.03,0.18);
  vec3 hor = vec3(0.02,0.18,0.32);
  vec3 col = mix(hor, mid, smoothstep(-0.05, 0.25, h));
  col = mix(col, top, smoothstep(0.25, 0.9, h));
  // aurora band
  float a = sin(d.x*6.0 + uTime*0.15) * sin(d.z*4.0 - uTime*0.1);
  float band = smoothstep(0.12, 0.0, abs(h - 0.32 - a*0.06));
  col += band * vec3(0.1,0.6,0.7) * 0.35;
  col += band * vec3(0.5,0.2,0.8) * 0.2 * (0.5+0.5*sin(d.x*3.0+uTime*0.2));
  // below horizon fade into abyss
  col = mix(vec3(0.0,0.01,0.03), col, smoothstep(-0.5, 0.0, h));
  gl_FragColor = vec4(col,1.0);
}`;

export function Sky() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((_, dt) => { if (mat.current) mat.current.uniforms.uTime.value += dt; });
  return (
    <mesh scale={900} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial ref={mat} side={THREE.BackSide} vertexShader={skyVert} fragmentShader={skyFrag} uniforms={uniforms} depthWrite={false} />
    </mesh>
  );
}

const planetFrag = `
varying vec3 vN; varying vec3 vP;
uniform float uTime;
float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
float noise(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.0-2.0*f);
  float n=mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
              mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); return n; }
void main(){
  vec3 p = vP*3.0 + vec3(uTime*0.02,0.0,0.0);
  float n = noise(p)*0.5 + noise(p*2.1)*0.25 + noise(p*4.3)*0.125;
  float bands = sin(vP.y*14.0 + n*6.0)*0.5+0.5;
  vec3 a = vec3(0.12,0.05,0.35), b = vec3(0.05,0.35,0.55), c = vec3(0.6,0.2,0.8);
  vec3 col = mix(a, b, bands); col = mix(col, c, smoothstep(0.55,0.8,n));
  float light = clamp(dot(normalize(vN), normalize(vec3(-0.6,0.4,0.7))), 0.0, 1.0);
  float rim = pow(1.0 - abs(dot(normalize(vN), vec3(0,0,1))), 3.0);
  // city lights on night side
  float lights = step(0.86, noise(vP*40.0)) * (1.0-light) * 0.8;
  gl_FragColor = vec4(col*(0.15+light*0.95) + rim*vec3(0.3,0.7,1.0)*0.8 + lights*vec3(0.4,0.9,1.0), 1.0);
}`;
const planetVert = `varying vec3 vN; varying vec3 vP; void main(){ vP = position; vN = normalMatrix*normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `;

export function Planet({ position = [-260, 120, -520] as [number, number, number], scale = 160 }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.01;
    if (mat.current) mat.current.uniforms.uTime.value += dt;
  });
  return (
    <group position={position}>
      <mesh ref={ref} scale={scale}>
        <sphereGeometry args={[1, 64, 32]} />
        <shaderMaterial ref={mat} vertexShader={planetVert} fragmentShader={planetFrag} uniforms={uniforms} />
      </mesh>
      <mesh scale={scale * 1.08}>
        <sphereGeometry args={[1, 48, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.07} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      <mesh rotation={[1.25, 0.2, 0.3]} scale={scale}>
        <ringGeometry args={[1.35, 1.9, 96]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function Motes({ count = 1200, spread = 140, color = "#7dd3fc" }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const r = rng(7);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (r() - 0.5) * spread * 2;
      arr[i * 3 + 1] = r() * 40 - 8;
      arr[i * 3 + 2] = (r() - 0.5) * spread * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, [count, spread]);
  useFrame((s) => {
    if (!ref.current) return;
    ref.current.rotation.y = s.clock.elapsedTime * 0.006;
    ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.2) * 1.5;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.35} color={color} transparent opacity={0.8} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/** Glowing Lumen river spiralling beneath the archipelago. */
export function LumenRiver() {
  const ref = useRef<THREE.Mesh>(null);
  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200;
      const a = t * Math.PI * 6;
      const rad = 30 + t * 90;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, -30 - t * 40 + Math.sin(a * 2) * 3, Math.sin(a) * rad));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  useFrame((s) => {
    const m = ref.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = 0.55 + Math.sin(s.clock.elapsedTime * 1.3) * 0.15;
  });
  return (
    <mesh ref={ref}>
      <tubeGeometry args={[curve, 400, 1.2, 8, false]} />
      <meshBasicMaterial color="#22d3ee" transparent opacity={0.6} toneMapped={false} />
    </mesh>
  );
}

export function Backdrop({ low }: { low: boolean }) {
  return (
    <>
      <Sky />
      <Stars radius={500} depth={120} count={low ? 1500 : 5000} factor={6} fade speed={0.4} />
      <Planet />
      <Motes count={low ? 350 : 1400} />
      <LumenRiver />
    </>
  );
}
