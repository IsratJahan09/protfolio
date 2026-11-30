"use client";
import { useRef, useState } from "react";
import { input } from "@/lib/input";

/** Virtual joystick for touch devices. Writes to the shared input state. */
export default function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);
  const R = 46;

  const update = (cx: number, cy: number) => {
    const r = base.current!.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
    setKnob({ x: dx, y: dy });
    input.joy.x = dx / R; input.joy.y = dy / R;
    input.boost = d > R * 0.95;
  };
  const end = () => { active.current = null; setKnob({ x: 0, y: 0 }); input.joy.x = 0; input.joy.y = 0; input.boost = false; };

  return (
    <div ref={base} aria-label="Movement joystick" role="application"
      className="pointer-events-auto relative h-32 w-32 touch-none rounded-full border border-cyan-300/30 bg-slate-900/40 backdrop-blur"
      onPointerDown={(e) => { active.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); update(e.clientX, e.clientY); }}
      onPointerMove={(e) => { if (active.current === e.pointerId) update(e.clientX, e.clientY); }}
      onPointerUp={end} onPointerCancel={end}>
      <div className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full bg-cyan-300/40 shadow-[0_0_20px_#22d3ee]"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
    </div>
  );
}
