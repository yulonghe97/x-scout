#!/usr/bin/env node
// Checks every recipe, and writes the lists in README.md, README.zh-CN.md and SKILL.md from them.
//   node tools/check.mjs            report problems
//   node tools/check.mjs --write    also update the lists
//   node tools/check.mjs --build    also build every page
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const home = fileURLToPath(new URL("..", import.meta.url));
const at = (...p) => join(home, ...p);
const REPO = "https://github.com/yulonghe97/x-dashboards";
const [write, build] = ["--write", "--build"].map((f) => process.argv.includes(f));
const problems = [];

const FILES = ["RECIPE.md", "Page.tsx", "sample.json", "preview.png"];
const IMPORTS = /^(react|recharts|motion\/react|sonner|@phosphor-icons\/react|@\/components\/ui\/[a-z-]+|@\/lib\/utils|@\/hooks\/use-mobile|\.\/kit)$/;
const SECRET = /ghp_\w{20}|github_pat_\w{20}|sk-[\w-]{20}|AKIA\w{16}|\b(?:ack|aat)_\w{12}|xox[bp]-\w{10}|BEGIN [A-Z ]*PRIVATE KEY/;
const EMAIL = /[\w.+-]+@[\w-]+\.(?!png|jpg)[a-z]{2,}/i;

const recipes = readdirSync(at("recipes")).filter((n) => !n.startsWith(".")).map((name) => {
  const bad = (m) => problems.push(`recipes/${name}: ${m}`);
  const read = (f) => (existsSync(at("recipes", name, f)) ? readFileSync(at("recipes", name, f), "utf8") : "");
  if (!/^[a-z]+(-[a-z]+)+$/.test(name)) bad("name the folder with a verb and a thing, like find-customers");
  for (const f of FILES) if (!existsSync(at("recipes", name, f))) bad(`${f} is missing`);
  for (const f of readdirSync(at("recipes", name))) if (!FILES.includes(f)) bad(`${f} does not belong here. A recipe has only ${FILES.join(", ")}`);

  const head = Object.fromEntries((read("RECIPE.md").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "").split("\n").map((l) => l.match(/^(\w+):\s*"?(.*?)"?\s*$/)?.slice(1) ?? []).filter((x) => x.length));
  for (const [k, max] of Object.entries({ title: 24, pain: 140, paste: 200, by: 39 })) {
    if (!head[k]) bad(`RECIPE.md needs "${k}:" at the top`);
    else if (head[k].length > max) bad(`"${k}" is longer than ${max} characters`);
  }

  const page = read("Page.tsx");
  for (const [, m] of page.matchAll(/from "([^"]+)"/g)) if (!IMPORTS.test(m)) bad(`Page.tsx cannot import "${m}"`);
  const risky = page.match(/\b(fetch|eval|XMLHttpRequest|WebSocket|importScripts)\s*\(|dangerouslySetInnerHTML|\bimport\(|<script|<iframe/);
  if (risky) bad(`Page.tsx cannot use ${risky[0].trim()}. A page shows data.json and what people click, nothing else`);
  const paste = page.match(/paste:\s*"([^"]+)"/)?.[1];
  if (page && paste !== `Use ${REPO} to ${head.paste}`) bad(`"paste" in Page.tsx must be "Use ${REPO} to " and then the "paste" of RECIPE.md`);

  try {
    const d = JSON.parse(read("sample.json") || "{}");
    if (!d.on || !d.source) bad('sample.json needs "on" and "source"');
  } catch (e) { bad(`sample.json: ${e.message}`); }
  for (const f of ["RECIPE.md", "Page.tsx", "sample.json"]) {
    if (SECRET.test(read(f))) bad(`${f} holds something that looks like a key`);
    if (EMAIL.test(read(f))) bad(`${f} holds an email address`);
  }
  for (const [f, kb] of [["sample.json", 200], ["preview.png", 400]]) if (existsSync(at("recipes", name, f)) && statSync(at("recipes", name, f)).size > kb * 1024) bad(`${f} is over ${kb} KB`);
  return { name, ...head };
});

const order = ["find-customers", "answer-launch", "approve-posts", "hear-feedback", "study-account", "watch-rivals", "check-creators"];
recipes.sort((a, b) => (order.indexOf(a.name) + 1 || 99) - (order.indexOf(b.name) + 1 || 99) || a.name.localeCompare(b.name));

const gallery = (zh) => recipes.map((r) => {
  const t = (k) => (zh && r[`zh_${k}`]) || r[k];
  const shot = `<img src="recipes/${r.name}/preview.png" alt="${t("title")}" width="100%">`;
  const links = [r.demo && `[${zh ? "在线看" : "Open the live page"}](${r.demo})`, `[${zh ? "做法" : "How it decides"}](recipes/${r.name}/RECIPE.md)`, `${zh ? "作者" : "By"} [@${r.by}](https://github.com/${r.by})`].filter(Boolean).join(" · ");
  return `### ${t("title")}\n\n${t("pain")}\n\n\`\`\`text\n${zh ? `用 ${REPO} ` : `Use ${REPO} to `}${t("paste")}\n\`\`\`\n\n${r.demo ? `<a href="${r.demo}">${shot}</a>` : shot}\n\n${links}`;
}).join("\n\n");
const lists = {
  "README.md": gallery(false),
  "README.zh-CN.md": gallery(true),
  "SKILL.md": ["| Job | Why they need it | Recipe |", "|---|---|---|", ...recipes.map((r) => `| ${r.title} | ${r.pain} | \`recipes/${r.name}/RECIPE.md\` |`)].join("\n"),
};
for (const [file, list] of Object.entries(lists)) {
  const old = readFileSync(at(file), "utf8");
  const next = old.replace(/(<!-- recipes:start -->)[\s\S]*?(<!-- recipes:end -->)/, (_, a, b) => `${a}\n${list}\n${b}`);
  if (next === old) continue;
  if (write) writeFileSync(at(file), next);
  else problems.push(`${file}: the list of recipes is old. Run node tools/check.mjs --write`);
}

if (build && !problems.length) {
  const dir = mkdtempSync(join(tmpdir(), "dashboards-"));
  const node = promisify(execFile).bind(null, "node");
  const make = async ({ name }) => {
    await node([at("tools/start.mjs"), name, join(dir, name)]);
    await node([at("tools/build.mjs"), join(dir, name)]).catch((e) => problems.push(`recipes/${name}: the page does not build\n${e.stderr}`));
  };
  // The first build can download the page parts. The others share them.
  await make(recipes[0]);
  await Promise.all(recipes.slice(1).map(make));
  rmSync(dir, { recursive: true, force: true });
}
console.log(problems.length ? problems.join("\n") : `${recipes.length} recipes, no problems.`);
process.exit(problems.length ? 1 : 0);
