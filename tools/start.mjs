#!/usr/bin/env node
// Starts a dashboard from a job: node tools/start.mjs find-customers ./my-dashboard
import { cpSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const home = fileURLToPath(new URL("..", import.meta.url));
const [name, out] = process.argv.slice(2);
const names = readdirSync(join(home, "jobs")).filter((n) => existsSync(join(home, "jobs", n, "Page.tsx")));
if (!out || !names.includes(name)) {
  console.error(`node tools/start.mjs <job> <new folder>\nJobs: ${names.join(", ")}`);
  process.exit(1);
}
if (existsSync(out)) {
  console.error(`${out} already exists. Give a new folder.`);
  process.exit(1);
}
for (const f of ["App.tsx", "kit.tsx", "app.css", "components.json", ".artifact"]) cpSync(join(home, "kit", f), join(out, f), { recursive: true });
cpSync(join(home, "jobs", name, "Page.tsx"), join(out, "Page.tsx"));
cpSync(join(home, "jobs", name, "sample.json"), join(out, "data.json"));
console.log(`${out} is ready. data.json holds sample data in the right shape. Replace it with yours.`);
