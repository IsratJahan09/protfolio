"use client";
import { useState } from "react";
import {
  achievements, certificates, competitive, education, experience, profile, projects, publications, skills, timeline,
} from "@/data/portfolio";
import { realms } from "@/data/world";
import ContactForm from "./ContactForm";

export function Links({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <a className="btn-primary" href={profile.resumeUrl} {...(profile.resumeUrl.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : { download: true })}>⤓ Download CV</a>
      {profile.github && <a className="btn-ghost" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
      {profile.linkedin && <a className="btn-ghost" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
      <a className="btn-ghost" href={`mailto:${profile.email}`}>✉ {profile.email}</a>
    </div>
  );
}

export function Welcome() {
  return (
    <div className="space-y-4 text-sm text-slate-300">
      <p>Nexora is a civilization whose living ecosystem <i>is</i> a working software system. The glowing packets crossing the bridges are requests, the Gates are an API gateway, the Undercore under the islands is the backend, and the crystals are indexed memory. <b className="text-white">Everything you see here stands for something real engineers build.</b></p>
      <div className="grid gap-2 sm:grid-cols-2">
        {realms.filter((r) => r.id !== "nexus").map((r) => (
          <div key={r.id} className="rounded-lg border p-3" style={{ borderColor: `${r.color}55`, background: `${r.color}10` }}>
            <div className="font-display" style={{ color: r.accent }}>{r.name}</div>
            <div className="text-xs">{r.subtitle}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
        <span><span className="kbd">W A S D</span> / arrows: move</span>
        <span><span className="kbd">Drag</span>: look around</span>
        <span><span className="kbd">Shift</span>: boost · <span className="kbd">Space</span>: jump</span>
        <span><span className="kbd">E</span>: interact</span>
        <span><span className="kbd">M</span>: map & fast travel</span>
        <span><span className="kbd">J</span>: journal · <span className="kbd">N</span>: NYRA</span>
        <span><span className="kbd">Esc</span>: pause & settings</span>
      </div>
      <p className="text-xs text-slate-400">Nothing is locked. Every realm and all professional information are available from the start, and Recruiter Mode is always one click away (top right).</p>
    </div>
  );
}

export function About() {
  return (
    <div className="space-y-4">
      <div>
        <div className="font-display text-2xl text-amber-200">{profile.name}</div>
        <div className="text-sm text-slate-300">{profile.title}</div>
        <div className="text-xs text-slate-400">{profile.location}</div>
      </div>
      <p className="text-slate-200">{profile.summary}</p>
      {profile.goals && <p className="text-slate-300"><b className="text-amber-200">Looking for:</b> {profile.goals}</p>}
      <div className="space-y-3">
        {experience.map((x) => (
          <div key={x.role} className="rounded-lg border border-amber-300/20 bg-amber-300/5 p-3">
            <div className="font-semibold">{x.role}</div>
            <div className="text-xs text-slate-400">{x.org} · {x.period}</div>
            <ul className="mt-1 list-disc pl-5 text-sm text-slate-300">{x.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ))}
      </div>
      <Links />
    </div>
  );
}

export function Education() {
  return (
    <div className="space-y-4">
      {education.map((e) => (
        <div key={e.school} className="rounded-xl border border-amber-300/25 bg-gradient-to-br from-amber-400/10 to-transparent p-5">
          <div className="label-sm !text-amber-300">{e.period}</div>
          <div className="mt-1 font-display text-xl">{e.degree}</div>
          <div className="text-slate-300">{e.school}</div>
          <div className="mt-3 inline-flex items-baseline gap-2 rounded-lg bg-black/40 px-3 py-2">
            <span className="text-xs text-slate-400">CGPA</span><span className="font-display text-2xl text-amber-200">{e.cgpa}</span>
          </div>
          <ul className="mt-3 space-y-1 text-sm">{e.notes.map((n) => <li key={n}>✦ {n}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

export function Timeline() {
  return (
    <ol className="relative space-y-4 border-l border-amber-300/30 pl-6">
      {timeline.map((t) => (
        <li key={t.title} className="relative">
          <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_12px_#fbbf24]" />
          <div className="font-mono text-xs text-amber-300">{t.date}</div>
          <div className="font-semibold">{t.title}</div>
          <div className="text-sm text-slate-400">{t.detail}</div>
        </li>
      ))}
    </ol>
  );
}

function SkillGroup({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div>
      <div className="label-sm" style={{ color }}>{title}</div>
      <div className="mt-1 flex flex-wrap gap-1.5">{items.map((s) => <span key={s} className="chip">{s}</span>)}</div>
    </div>
  );
}

export function FrontendSkills({ openStudio }: { openStudio: () => void }) {
  return (
    <div className="space-y-4">
      <SkillGroup title="In Israt's toolkit" items={[...skills.frontend, "JavaScript"]} color="#e879f9" />
      <div className="space-y-2">
        {projects.filter((p) => p.realm === "prism").map((p) => (
          <div key={p.id} className="rounded-lg border border-fuchsia-400/20 bg-fuchsia-400/5 p-3 text-sm"><b>{p.name}</b>: {p.tagline} <span className="text-slate-400">({p.stack.join(", ")})</span></div>
        ))}
      </div>
      <p className="text-sm text-slate-300">This website itself is built with Next.js, React, TypeScript, Tailwind CSS and React Three Fiber.</p>
      <button className="btn-primary !bg-fuchsia-300" onClick={openStudio}>Open the Interface Studio →</button>
    </div>
  );
}

export function BackendSkills({ openTracer }: { openTracer: () => void }) {
  return (
    <div className="space-y-4">
      <SkillGroup title="Backend" items={skills.backend} color="#4ade80" />
      <SkillGroup title="Databases" items={skills.databases} color="#fbbf24" />
      <SkillGroup title="Languages" items={skills.languages} color="#a3e635" />
      <SkillGroup title="Tools" items={skills.tools} color="#94a3b8" />
      <p className="text-sm text-slate-300">The Product Hunt RAG Analyzer exposes its pipeline through <b>FastAPI</b>, and EduBridge integrates a <b>REST API</b> with Supabase. The contact system on this site runs on a FastAPI + SQLAlchemy backend.</p>
      <button className="btn-primary !bg-emerald-300" onClick={openTracer}>Trace a request →</button>
    </div>
  );
}

export function Research({ openRag }: { openRag: () => void }) {
  return (
    <div className="space-y-4">
      {publications.map((p) => (
        <article key={p.title} className="rounded-xl border border-violet-400/30 bg-violet-500/10 p-5">
          <div className="flex flex-wrap items-center gap-2"><span className="chip !border-emerald-400/40 !text-emerald-200">{p.status}</span><span className="text-xs text-violet-200">{p.venue}</span></div>
          <h4 className="mt-2 font-display text-lg leading-snug">{p.title}</h4>
          <p className="mt-2 text-sm text-slate-300">{p.plain}</p>
          {p.url && <a className="btn-ghost mt-3" href={p.url} target="_blank" rel="noreferrer">Read the paper ↗</a>}
        </article>
      ))}
      <SkillGroup title="AI / ML" items={skills.aiml} color="#c4b5fd" />
      <button className="btn-primary !bg-violet-300" onClick={openRag}>See RAG in action →</button>
    </div>
  );
}

export function Projects() {
  const [sel, setSel] = useState(projects[0].id);
  const p = projects.find((x) => x.id === sel)!;
  return (
    <div className="grid gap-4 md:grid-cols-[220px_1fr]">
      <ul className="flex gap-2 overflow-x-auto md:flex-col" role="tablist">
        {projects.map((x) => (
          <li key={x.id}>
            <button role="tab" aria-selected={sel === x.id} onClick={() => setSel(x.id)}
              className={`w-full whitespace-nowrap rounded-lg border px-3 py-2 text-left text-sm md:whitespace-normal ${sel === x.id ? "border-sky-300 bg-sky-400/10 text-white" : "border-white/10 text-slate-300"}`}>
              ◆ {x.name}
            </button>
          </li>
        ))}
      </ul>
      <article className="rounded-xl border border-sky-300/25 bg-gradient-to-br from-sky-400/10 to-transparent p-5" role="tabpanel">
        <h4 className="font-display text-xl text-sky-100">{p.name}</h4>
        <p className="mt-1 text-slate-300">{p.tagline}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        {p.highlights.length > 0 && <ul className="mt-4 space-y-2 text-sm">{p.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-sky-300">▸</span>{h}</li>)}</ul>}
        <div className="mt-4 flex flex-wrap gap-2">
          {p.repo && <a className="btn-ghost" href={p.repo} target="_blank" rel="noreferrer">Source on GitHub ↗</a>}
          {p.demo && <a className="btn-primary" href={p.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
        </div>
      </article>
    </div>
  );
}

export function Achievements() {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {achievements.map((a) => (
          <div key={a.title} className="rounded-lg border border-sky-300/20 bg-sky-300/5 p-3">
            <div className="font-semibold">🏆 {a.title}</div>
            <div className="text-xs text-slate-400">{a.org}{a.date && ` · ${a.date}`}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="label-sm">Competitive programming</div>
        <div className="mt-1 flex items-baseline gap-2"><span className="font-display text-3xl text-sky-200">{competitive.solved}</span><span className="text-sm text-slate-400">problems solved</span></div>
        <p className="text-sm text-slate-300">{competitive.summary}</p>
        <ul className="mt-2 list-disc pl-5 text-sm text-slate-300">{competitive.contests.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>
      {certificates.length > 0 && (
        <div>
          <div className="label-sm">Certificates</div>
          <ul className="mt-1 text-sm">{certificates.map((c) => <li key={c.title}><a className="underline" href={c.url}>{c.title}</a> · {c.issuer}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

export function Contact() {
  return (
    <div className="space-y-5">
      <Links />
      <ContactForm />
    </div>
  );
}
