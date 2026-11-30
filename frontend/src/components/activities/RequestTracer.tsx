"use client";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/store/useGame";
import { projects } from "@/data/portfolio";

type NodeId = "client" | "gateway" | "backend" | "db" | "response";
type Step = { node: NodeId; state: "ok" | "fail" | "skip"; title: string; detail: string; payload: string };
type Scenario = { id: string; label: string; method: string; path: string; status: number; steps: Step[] };

const NODES: { id: NodeId; name: string; fiction: string }[] = [
  { id: "client", name: "Client", fiction: "Your browser" },
  { id: "gateway", name: "API Gateway", fiction: "Dimension Gate" },
  { id: "backend", name: "Backend (FastAPI)", fiction: "Undercore engine" },
  { id: "db", name: "Database (PostgreSQL)", fiction: "Undercore Ledger" },
  { id: "response", name: "Response", fiction: "Returning Lumen" },
];

const projJson = JSON.stringify(projects.slice(0, 2).map((p) => ({ id: p.id, name: p.name })), null, 2);

const SCENARIOS: Scenario[] = [
  {
    id: "list", label: "Fetch projects", method: "GET", path: "/api/projects", status: 200,
    steps: [
      { node: "client", state: "ok", title: "Browser sends an HTTP request", detail: "fetch() opens an HTTPS connection (TLS encrypts it) and sends a request line, headers and no body. GET means 'read data, change nothing'.", payload: "GET /api/projects HTTP/1.1\nHost: api.nexora.dev\nAccept: application/json" },
      { node: "gateway", state: "ok", title: "Gateway routes & rate-limits", detail: "The reverse proxy (e.g. Nginx) terminates TLS, checks the rate limit for this IP, and forwards /api/* to the backend service. Public routes need no auth.", payload: "rate_limit: 12/60 used\nroute: /api/* → backend:8000" },
      { node: "backend", state: "ok", title: "FastAPI matches the route", detail: "The router finds `@app.get('/api/projects')`, runs dependencies (a DB session), and calls the handler function.", payload: "@router.get('/api/projects', response_model=list[ProjectOut])\ndef list_projects(db: Session = Depends(get_db)): ..." },
      { node: "db", state: "ok", title: "SQL query runs", detail: "SQLAlchemy turns Python into SQL. An index on sort_order keeps it fast. Rows come back as Python objects.", payload: "SELECT id, name, tagline, stack\nFROM projects\nORDER BY sort_order;" },
      { node: "response", state: "ok", title: "200 OK + JSON", detail: "Pydantic serialises the rows into JSON matching the response schema, so the client always receives the same shape.", payload: `HTTP/1.1 200 OK\nContent-Type: application/json\n\n${projJson}` },
    ],
  },
  {
    id: "contact", label: "Send contact message", method: "POST", path: "/api/contact", status: 201,
    steps: [
      { node: "client", state: "ok", title: "Browser POSTs a JSON body", detail: "POST creates something. The form data travels as a JSON body with a Content-Type header.", payload: 'POST /api/contact\nContent-Type: application/json\n\n{"name":"Ada","email":"ada@example.com","message":"Hi!"}' },
      { node: "gateway", state: "ok", title: "CORS + rate limit", detail: "The gateway checks this origin is allowed (CORS) and that this IP hasn't spammed the form (5 messages/hour).", payload: "Origin: https://nexora.dev ✓\nrate_limit: 1/5 used" },
      { node: "backend", state: "ok", title: "Pydantic validates the body", detail: "The request body must match the ContactIn schema: valid email, name 1–100 chars, message 1–5000 chars. Invalid data never reaches the database.", payload: "class ContactIn(BaseModel):\n    name: str = Field(min_length=1, max_length=100)\n    email: EmailStr\n    message: str = Field(min_length=1, max_length=5000)" },
      { node: "db", state: "ok", title: "INSERT inside a transaction", detail: "Parameters are bound separately from the SQL text (no string concatenation), which prevents SQL injection. COMMIT makes it durable.", payload: "BEGIN;\nINSERT INTO messages (name, email, body)\nVALUES ($1, $2, $3) RETURNING id;\nCOMMIT;" },
      { node: "response", state: "ok", title: "201 Created", detail: "201 means a new resource was created. The response returns its id.", payload: 'HTTP/1.1 201 Created\n\n{"id": 42, "status": "received"}' },
    ],
  },
  {
    id: "invalid", label: "Send invalid email", method: "POST", path: "/api/contact", status: 422,
    steps: [
      { node: "client", state: "ok", title: "Body with a bad email", detail: "Client-side validation can be bypassed, so the server must validate too.", payload: '{"name":"Ada","email":"not-an-email","message":"Hi"}' },
      { node: "gateway", state: "ok", title: "Forwarded", detail: "The gateway doesn't understand business rules. It just routes.", payload: "route: /api/* → backend:8000" },
      { node: "backend", state: "fail", title: "Validation fails", detail: "Pydantic rejects the email. FastAPI short-circuits with 422 Unprocessable Entity and lists each error.", payload: "ValidationError: email\n  value is not a valid email address" },
      { node: "db", state: "skip", title: "Database never touched", detail: "Failing fast protects the database and saves work. Nothing is written.", payload: "(no query)" },
      { node: "response", state: "fail", title: "422 Unprocessable Entity", detail: "Status codes in 4xx mean 'the client made a mistake'. 5xx means the server failed.", payload: 'HTTP/1.1 422\n\n{"detail":[{"loc":["body","email"],"msg":"value is not a valid email address"}]}' },
    ],
  },
  {
    id: "auth", label: "Read admin inbox (no token)", method: "GET", path: "/api/admin/messages", status: 401,
    steps: [
      { node: "client", state: "ok", title: "No Authorization header", detail: "Protected routes expect a header like `Authorization: Bearer <token>`.", payload: "GET /api/admin/messages\n(no Authorization header)" },
      { node: "gateway", state: "ok", title: "Forwarded to auth dependency", detail: "Auth can live in the gateway or in the app. In this project the FastAPI dependency `require_admin` checks it.", payload: "route: /api/admin/* → backend:8000" },
      { node: "backend", state: "fail", title: "Authentication fails", detail: "No valid token, so 401 Unauthorized. (403 Forbidden would mean 'we know who you are, but you're not allowed'.) Tokens are compared in constant time to prevent timing attacks.", payload: "def require_admin(authorization: str = Header(None)):\n    if not secrets.compare_digest(token, settings.ADMIN_TOKEN):\n        raise HTTPException(401)" },
      { node: "db", state: "skip", title: "Private data stays private", detail: "Authorization happens before any query.", payload: "(no query)" },
      { node: "response", state: "fail", title: "401 Unauthorized", detail: "The client should ask the user to sign in.", payload: 'HTTP/1.1 401\nWWW-Authenticate: Bearer\n\n{"detail":"Not authenticated"}' },
    ],
  },
];

export default function RequestTracer() {
  const markUsed = useGame((s) => s.useActivity);
  const reduced = useGame((s) => s.reducedMotion);
  const [sc, setSc] = useState(SCENARIOS[0]);
  const [idx, setIdx] = useState(-1);
  const [focus, setFocus] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => stop, []);

  const run = () => {
    stop();
    markUsed("tracer");
    setFocus(null);
    if (reduced) { setIdx(sc.steps.length - 1); return; }
    setIdx(0);
    let i = 0;
    timer.current = setInterval(() => {
      i++;
      if (i >= sc.steps.length) return stop();
      setIdx(i);
    }, 1100);
  };

  const shown = focus ?? idx;
  const step = shown >= 0 ? sc.steps[shown] : null;
  const finished = idx === sc.steps.length - 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {SCENARIOS.map((s) => (
          <button key={s.id} aria-pressed={sc.id === s.id} onClick={() => { stop(); setSc(s); setIdx(-1); setFocus(null); }}
            className={`rounded-full border px-3 py-1 text-xs ${sc.id === s.id ? "border-emerald-300 text-emerald-200" : "border-white/15"}`}>{s.label}</button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <code className="rounded bg-black/50 px-3 py-1.5 font-mono text-sm text-emerald-200">{sc.method} {sc.path}</code>
        <button className="btn-primary !bg-emerald-300" onClick={run}>▶ Send request</button>
        {idx >= 0 && !finished && <button className="btn-ghost" onClick={() => { stop(); setIdx(sc.steps.length - 1); }}>Skip to end</button>}
        {finished && <span className={`font-mono text-sm ${sc.status < 300 ? "text-emerald-300" : "text-rose-300"}`}>→ {sc.status}</span>}
      </div>

      {/* pipeline */}
      <ol className="grid grid-cols-5 gap-1 sm:gap-2" aria-label="Request pipeline">
        {NODES.map((n, i) => {
          const s = sc.steps[i];
          const reached = idx >= i;
          const active = shown === i;
          const color = !reached ? "border-white/10 text-slate-500" : s.state === "fail" ? "border-rose-400 text-rose-200 bg-rose-500/10" : s.state === "skip" ? "border-slate-500 text-slate-400 border-dashed" : "border-emerald-400 text-emerald-100 bg-emerald-500/10";
          return (
            <li key={n.id} className="relative">
              <button disabled={!reached} onClick={() => setFocus(i)}
                className={`w-full rounded-xl border-2 p-2 text-left transition ${color} ${active ? "ring-2 ring-amber-300" : ""}`}>
                <div className="text-[11px] font-semibold leading-tight sm:text-sm">{n.name}</div>
                <div className="hidden text-[10px] opacity-70 sm:block">{n.fiction}</div>
              </button>
              {i < NODES.length - 1 && (
                <div className={`absolute -right-2 top-1/2 z-10 hidden h-0.5 w-3 sm:block ${idx > i ? "bg-amber-300" : "bg-white/10"}`} />
              )}
            </li>
          );
        })}
      </ol>

      <div className="min-h-[220px] rounded-xl border border-white/10 bg-black/40 p-4" aria-live="polite">
        {step ? (
          <>
            <div className="label-sm !text-amber-300">Step {shown + 1} · {NODES[shown].name}</div>
            <h4 className="mt-1 font-display text-lg">{step.title}</h4>
            <p className="mt-1 text-sm text-slate-300">{step.detail}</p>
            <pre className="scrollbar-thin mt-3 max-h-48 overflow-auto rounded-lg bg-black/60 p-3 font-mono text-[12px] text-emerald-100">{step.payload}</pre>
          </>
        ) : (
          <p className="text-sm text-slate-400">Pick a scenario and press <b>Send request</b>. Each stage lights up in turn, and you can click any lit stage to inspect it. This is a simulated trace. The code shown matches the real FastAPI backend that ships with this site.</p>
        )}
      </div>
    </div>
  );
}
