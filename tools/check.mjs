#!/usr/bin/env node
// Checks every job and every link between the files:  node tools/check.mjs
// The same, and builds every page:                   node tools/check.mjs --build
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const home = fileURLToPath(new URL("..", import.meta.url));
const at = (...p) => join(home, ...p);
const read = (...p) => (existsSync(at(...p)) ? readFileSync(at(...p), "utf8") : "");
const REPO = "https://github.com/yulonghe97/x-scout";
const problems = [];

const PAGE = ["Page.tsx", "sample.json", "preview.png"];
const IMPORTS = /^(react|recharts|motion\/react|sonner|@phosphor-icons\/react|@\/components\/ui\/[a-z-]+|@\/lib\/utils|@\/hooks\/use-mobile|\.\/kit)$/;
const SECRET = /ghp_\w{20}|github_pat_\w{20}|sk-[\w-]{20}|AKIA\w{16}|\b(?:ack|aat)_\w{12}|xox[bp]-\w{10}|BEGIN [A-Z ]*PRIVATE KEY/;
const EMAIL = /[\w.+-]+@[\w-]+\.(?!png|jpg)[a-z]{2,}/i;

const jobs = readdirSync(at("jobs")).filter((n) => !n.startsWith("."));
for (const name of jobs) {
  const bad = (m) => problems.push(`jobs/${name}: ${m}`);
  const files = readdirSync(at("jobs", name));
  if (!/^[a-z]+(-[a-z]+)+$/.test(name)) bad("name the folder like find-customers");
  if (!files.includes("JOB.md")) bad("JOB.md is missing");
  for (const f of files) if (![...PAGE, "JOB.md"].includes(f)) bad(`${f} does not belong here`);
  for (const f of ["SKILL.md", "README.md", "README.zh-CN.md"]) if (!read(f).includes(`jobs/${name}/JOB.md`)) bad(`${f} does not link to its JOB.md`);
  for (const f of files.filter((x) => !x.endsWith(".png"))) {
    if (SECRET.test(read("jobs", name, f))) bad(`${f} holds something that looks like a key`);
    if (EMAIL.test(read("jobs", name, f))) bad(`${f} holds an email address`);
  }
  // A page is optional, but never half of one.
  if (!files.some((f) => PAGE.includes(f))) continue;
  for (const f of PAGE) if (!files.includes(f)) bad(`it has a page, but ${f} is missing`);
  const page = read("jobs", name, "Page.tsx");
  for (const [, m] of page.matchAll(/from "([^"]+)"/g)) if (!IMPORTS.test(m)) bad(`Page.tsx cannot import "${m}"`);
  const risky = page.match(/\b(fetch|eval|XMLHttpRequest|WebSocket|importScripts)\s*\(|dangerouslySetInnerHTML|\bimport\(|<script|<iframe/);
  if (risky) bad(`Page.tsx cannot use ${risky[0].trim()}. A page shows data.json and what people click, nothing else`);
  if (!page.includes(`paste: "Use ${REPO} to `)) bad(`"paste" in Page.tsx must start with "Use ${REPO} to "`);
  try {
    const d = JSON.parse(read("jobs", name, "sample.json") || "{}");
    if (!d.on || !d.source) bad('sample.json needs "on" and "source"');
  } catch (e) { bad(`sample.json: ${e.message}`); }
  for (const [f, kb] of [["sample.json", 200], ["preview.png", 400]]) if (files.includes(f) && statSync(at("jobs", name, f)).size > kb * 1024) bad(`${f} is over ${kb} KB`);
}

for (const f of ["README.md", "README.zh-CN.md", "SKILL.md", "AGENTS.md", "CONTRIBUTING.md", "references/page.md", ...jobs.map((n) => `jobs/${n}/JOB.md`)]) {
  for (const [, link] of read(f).matchAll(/(?:\]\(|(?:src|href)=")(?!https?:|#)([^)"#]+)/g)) if (!existsSync(at(dirname(f), link))) problems.push(`${f}: the link to ${link} is dead`);
}

const pages = jobs.filter((n) => existsSync(at("jobs", n, "Page.tsx")));
if (process.argv.includes("--build") && !problems.length) {
  const dir = mkdtempSync(join(tmpdir(), "x-scout-check-"));
  const node = promisify(execFile).bind(null, "node");
  const make = async (name) => {
    await node([at("tools/start.mjs"), name, join(dir, name)]);
    await node([at("tools/build.mjs"), join(dir, name)]).catch((e) => problems.push(`jobs/${name}: the page does not build\n${e.stderr}`));
  };
  // The first build can download the page parts. The others share them.
  await make(pages[0]);
  await Promise.all(pages.slice(1).map(make));
  rmSync(dir, { recursive: true, force: true });
}
console.log(problems.length ? problems.join("\n") : `${jobs.length} jobs, ${pages.length} with a page, no problems.`);
process.exit(problems.length ? 1 : 0);
