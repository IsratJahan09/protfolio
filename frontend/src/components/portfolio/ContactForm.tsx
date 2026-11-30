"use client";
import { useState } from "react";
import { profile } from "@/data/portfolio";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export default function ContactForm({ compact = false }: { compact?: boolean }) {
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!API) {
      const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Hello from your portfolio")}&body=${body}`;
      return;
    }
    setState("sending");
    try {
      const r = await fetch(`${API}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(Array.isArray(j.detail) ? j.detail.map((d: { msg: string }) => d.msg).join("; ") : j.detail || `HTTP ${r.status}`);
      }
      setState("ok");
      setForm({ name: "", email: "", message: "", website: "" });
    } catch (e) {
      setErr((e as Error).message);
      setState("error");
    }
  };

  const input = "w-full rounded-lg border border-white/15 bg-slate-900/80 px-3 py-2 text-sm focus:border-cyan-300 focus:outline-none";
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        <label className="block text-sm"><span className="text-slate-300">Name</span>
          <input required maxLength={100} className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="block text-sm"><span className="text-slate-300">Email</span>
          <input required type="email" maxLength={254} className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      </div>
      {/* honeypot: hidden from humans, bots fill it */}
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
      <label className="block text-sm"><span className="text-slate-300">Message</span>
        <textarea required maxLength={5000} rows={compact ? 3 : 5} className={input} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : API ? "Send message" : "Compose email"}</button>
        {!API && <span className="text-xs text-slate-400">Opens your email app (backend not connected in this build).</span>}
        {state === "ok" && <span className="text-sm text-emerald-300" role="status">Message received. Thank you!</span>}
        {state === "error" && <span className="text-sm text-rose-300" role="alert">Couldn't send: {err}. You can email {profile.email} directly.</span>}
      </div>
    </form>
  );
}
