// Exports src/data/portfolio.ts → ../backend/data/portfolio.json so the API serves the same single source of truth.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as data from "../src/data/portfolio";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../../backend/data/portfolio.json");
mkdirSync(dirname(out), { recursive: true });
const { profile, education, skills, projects, publications, competitive, achievements, experience, certificates, timeline } = data;
writeFileSync(out, JSON.stringify({ profile, education, skills, projects, publications, competitive, achievements, experience, certificates, timeline }, null, 2));
console.log("wrote", out);
