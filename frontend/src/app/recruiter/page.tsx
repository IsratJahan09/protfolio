import type { Metadata } from "next";
import Link from "next/link";
import {
  achievements, competitive, education, experience, profile, projects, publications, skills, certificates,
} from "@/data/portfolio";
import ContactForm from "@/components/portfolio/ContactForm";

export const metadata: Metadata = {
  title: `${profile.name} · Software Engineer · Portfolio`,
  description: profile.summary,
};

const H2 = ({ children, n }: { children: React.ReactNode; n: string }) => (
  <h2 className="mb-6 flex items-baseline gap-4 font-display text-2xl text-white sm:text-3xl">
    <span className="font-mono text-sm text-cyan-400">{n}</span>{children}
  </h2>
);

export default function Recruiter() {
  const skillRows: [string, string[]][] = [
    ["Languages", skills.languages], ["Frontend & Mobile", skills.frontend], ["Backend", skills.backend],
    ["Databases", skills.databases], ["AI / ML", skills.aiml], ["Tools", skills.tools],
  ];
  return (
    <div className="min-h-screen bg-[#05070f] text-slate-200">
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#05070f]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <div className="font-display text-sm tracking-[0.2em]">{profile.name.toUpperCase()}</div>
          <div className="flex overflow-hidden rounded-full border border-white/15 text-[11px] font-semibold tracking-wider">
            <Link href="/" className="px-3 py-2 hover:bg-white/10">EXPLORE NEXORA</Link>
            <span className="bg-cyan-300 px-3 py-2 text-slate-950">RECRUITER MODE</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        {/* hero */}
        <section className="grid gap-10 py-16 md:grid-cols-[1.4fr_1fr] md:py-24">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan-400">{profile.location}</p>
            <h1 className="mt-3 font-display text-4xl leading-tight text-white sm:text-6xl">{profile.name}</h1>
            <p className="mt-3 text-lg text-cyan-100">{profile.title}</p>
            <p className="mt-6 max-w-2xl leading-relaxed text-slate-300">{profile.summary}</p>
            {profile.goals && <p className="mt-3 max-w-2xl text-slate-300">{profile.goals}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <a className="btn-primary !px-6 !py-3" href={profile.resumeUrl} {...(profile.resumeUrl.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : { download: true })}>⤓ Download CV</a>
              <a className="btn-ghost !px-6 !py-3" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a className="btn-ghost !px-6 !py-3" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
              <a className="btn-ghost !px-6 !py-3" href="#contact">Contact</a>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px self-end overflow-hidden rounded-2xl border border-white/10 bg-white/10">
            {[
              ["CGPA", education[0].cgpa],
              ["Problems solved", competitive.solved],
              ["Publication", "MIET 2026"],
              ["Learnathon 3.0", "1st Runner-up"],
            ].map(([k, v]) => (
              <div key={k} className="bg-[#070a15] p-5">
                <dt className="text-xs text-slate-400">{k}</dt>
                <dd className="mt-1 font-display text-xl text-white">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t border-white/5 py-14" id="skills">
          <H2 n="01">Technical skills</H2>
          <div className="divide-y divide-white/5 rounded-2xl border border-white/10">
            {skillRows.map(([k, v]) => (
              <div key={k} className="grid gap-2 px-5 py-4 sm:grid-cols-[200px_1fr]">
                <div className="text-sm text-slate-400">{k}</div>
                <div className="flex flex-wrap gap-2">{v.map((s) => <span key={s} className="rounded-md bg-white/5 px-2.5 py-1 text-sm">{s}</span>)}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-white/5 py-14" id="projects">
          <H2 n="02">Projects</H2>
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((p, i) => (
              <article key={p.id} className={`flex flex-col rounded-2xl border border-white/10 bg-gradient-to-br p-6 ${i === 0 ? "from-violet-500/10 md:col-span-2" : "from-white/[0.03]"} to-transparent`}>
                <h3 className="font-display text-xl text-white">{p.name}</h3>
                <p className="mt-1 text-slate-300">{p.tagline}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{p.stack.map((s) => <span key={s} className="rounded bg-cyan-300/10 px-2 py-0.5 font-mono text-xs text-cyan-200">{s}</span>)}</div>
                {p.highlights.length > 0 && <ul className="mt-4 space-y-1.5 text-sm text-slate-300">{p.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-cyan-400">–</span>{h}</li>)}</ul>}
                {(p.repo || p.demo) && (
                  <div className="mt-auto flex gap-3 pt-5 text-sm">
                    {p.repo && <a className="text-cyan-300 hover:underline" href={p.repo} target="_blank" rel="noreferrer">Source ↗</a>}
                    {p.demo && <a className="text-cyan-300 hover:underline" href={p.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="border-t border-white/5 py-14" id="research">
          <H2 n="03">Research</H2>
          {publications.map((p) => (
            <article key={p.title} className="rounded-2xl border border-violet-400/20 bg-violet-500/[0.06] p-6">
              <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-emerald-200">{p.status}</span><span className="text-violet-200">{p.venue}</span></div>
              <h3 className="mt-3 font-display text-lg leading-snug text-white sm:text-xl">{p.title}</h3>
              <p className="mt-3 max-w-3xl text-slate-300">{p.plain}</p>
              {p.url && <a className="mt-4 inline-block text-cyan-300 hover:underline" href={p.url} target="_blank" rel="noreferrer">Read paper ↗</a>}
            </article>
          ))}
        </section>

        <section className="grid gap-10 border-t border-white/5 py-14 md:grid-cols-2">
          <div id="education">
            <H2 n="04">Education</H2>
            {education.map((e) => (
              <div key={e.school}>
                <div className="font-semibold text-white">{e.degree}</div>
                <div className="text-slate-300">{e.school}</div>
                <div className="text-sm text-slate-400">{e.period} · CGPA {e.cgpa}</div>
                <ul className="mt-2 text-sm text-slate-300">{e.notes.map((n) => <li key={n}>• {n}</li>)}</ul>
              </div>
            ))}
          </div>
          <div id="experience">
            <H2 n="05">Training & leadership</H2>
            <div className="space-y-5">
              {experience.map((x) => (
                <div key={x.role}>
                  <div className="font-semibold text-white">{x.role}</div>
                  <div className="text-sm text-slate-400">{x.org} · {x.period}</div>
                  <ul className="mt-1 text-sm text-slate-300">{x.points.map((p) => <li key={p}>• {p}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-white/5 py-14" id="achievements">
          <H2 n="06">Achievements & competitive programming</H2>
          <div className="grid gap-8 md:grid-cols-2">
            <ul className="space-y-3">
              {achievements.map((a) => (
                <li key={a.title} className="rounded-xl border border-white/10 p-4"><div className="text-white">{a.title}</div><div className="text-sm text-slate-400">{a.org}{a.date && ` · ${a.date}`}</div></li>
              ))}
            </ul>
            <div>
              <p className="text-slate-300">{competitive.summary} <b className="text-white">{competitive.solved}</b> problems solved.</p>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-300">{competitive.contests.map((c) => <li key={c}>▸ {c}</li>)}</ul>
              {certificates.length > 0 && <ul className="mt-4 text-sm">{certificates.map((c) => <li key={c.title}><a href={c.url} className="text-cyan-300">{c.title}</a> · {c.issuer}</li>)}</ul>}
            </div>
          </div>
        </section>

        <section className="border-t border-white/5 py-14" id="contact">
          <H2 n="07">Contact</H2>
          <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
            <div className="space-y-2 text-slate-300">
              <p>Email: <a className="text-cyan-300" href={`mailto:${profile.email}`}>{profile.email}</a></p>
              {profile.showPhone && <p>Phone: {profile.phone}</p>}
              <p>Location: {profile.location}</p>
              <p><a className="text-cyan-300" href={profile.github} target="_blank" rel="noreferrer">GitHub</a> · <a className="text-cyan-300" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></p>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {profile.name} · <Link href="/" className="text-cyan-400">Return to Nexora</Link>
      </footer>
    </div>
  );
}
