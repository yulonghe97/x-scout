#!/usr/bin/env node
// Builds a dashboard folder into one HTML file, with no account: node tools/build.mjs ./my-dashboard
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir, userInfo } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !existsSync(join(dir, "Page.tsx"))) {
  console.error("node tools/build.mjs <dashboard folder>");
  process.exit(1);
}

// The page parts are installed once, in the user's cache. This folder stays clean, and every copy of it shares them.
const source = fileURLToPath(new URL("../kit/local", import.meta.url));
const hash = createHash("sha256");
for (const f of readdirSync(source, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)).sort()) hash.update(readFileSync(f));
const id = hash.digest("hex").slice(0, 10);
const uid = userInfo().uid;
const caches = [join(process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "x-dashboards"), join(tmpdir(), `x-dashboards-${uid}`)];
// The temporary folder can be shared. Code that another person put there must not run.
const mine = (p) => uid < 0 || statSync(p).uid === uid;
let local = caches.map((c) => join(c, id)).find((p) => existsSync(p) && mine(p) && mine(dirname(p)));
if (!local) {
  console.log("First build: downloading the page parts. This takes up to a minute, once.");
  let temp;
  // The sandbox of an agent can refuse the user's cache. The temporary folder works there.
  for (const c of caches) {
    try {
      mkdirSync(c, { recursive: true });
      if (mine(c)) { temp = mkdtempSync(join(c, "new-")); break; }
    } catch { /* try the next one */ }
  }
  if (!temp) throw new Error(`Can't write to ${caches.join(" or ")}.`);
  const cache = dirname(temp);
  local = join(cache, id);
  cpSync(source, temp, { recursive: true });
  const npm = (...args) => spawnSync("npm", args, { cwd: temp, encoding: "utf8", shell: process.platform === "win32", env: { ...process.env, ...(cache === caches[1] && { npm_config_cache: join(cache, "npm") }) } });
  // With no network, an install tries in silence for minutes. One ping tells at once.
  const offline = /ENOTFOUND|EAI_AGAIN|ENETUNREACH|ECONNREFUSED/.test(npm("ping", "--fetch-retries=0").stderr);
  const install = offline ? null : npm("install", "--no-audit", "--no-fund", "--loglevel=error");
  if (install?.status !== 0) {
    rmSync(temp, { recursive: true, force: true });
    console.error(`The page parts could not be downloaded from the npm registry. If you run in a sandbox, run the same command again with network access.${install ? `\n${install.stderr}` : ""}`);
    process.exit(1);
  }
  // Two builds can start together. The first one to finish wins.
  if (existsSync(local)) rmSync(temp, { recursive: true, force: true });
  else renameSync(temp, local);
}
const load = (name) => import(pathToFileURL(join(local, "node_modules", name)));
const { build } = await load("vite/dist/node/index.js");
const { default: tailwind } = await load("@tailwindcss/vite/dist/index.mjs");
const { viteSingleFile } = await load("vite-plugin-singlefile/dist/esm/index.js");

// The build runs on a copy in the temporary folder, so your folder needs no node_modules and the cache is only read.
const work = realpathSync(mkdtempSync(join(tmpdir(), "dashboard-build-")));
symlinkSync(join(local, "node_modules"), join(work, "node_modules"), "junction");
const parts = local.replaceAll("\\", "/");
cpSync(dir, work, { recursive: true, filter: (f) => !/node_modules|\.artifactcafe|\.html$/.test(f.slice(dir.length)) });
const title = readFileSync(join(dir, "Page.tsx"), "utf8").match(/name:\s*"([^"]+)"/)?.[1] ?? "Dashboard";
writeFileSync(join(work, "App.tsx"), readFileSync(join(work, "App.tsx"), "utf8").replace('import "./app.css"\n', ""));
writeFileSync(join(work, "main.css"), `@import "tailwindcss" source(none);\n@import "tw-animate-css";\n@import "${parts}/shadcn.css";\n@import "${parts}/base.css";\n@import "./app.css";\n@source ".";\n@source "${parts}/ui";\n`);
writeFileSync(join(work, "main.tsx"), 'import "./main.css"\nimport { createRoot } from "react-dom/client"\nimport App from "./App"\ncreateRoot(document.getElementById("root")!).render(<App />)\n');
writeFileSync(join(work, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head><body><div id="root"></div><script type="module" src="./main.tsx"></script></body></html>`);
try {
  await build({
    root: work, configFile: false, logLevel: "error", plugins: [tailwind(), viteSingleFile()],
    resolve: { alias: [{ find: /^@\/components\/ui/, replacement: `${parts}/ui` }, { find: "@/lib/utils", replacement: `${parts}/utils.ts` }, { find: "@/hooks/use-mobile", replacement: `${parts}/use-mobile.ts` }, { find: "@artifact-cafe/app", replacement: `${parts}/cafe.tsx` }] },
    build: { outDir: join(work, "dist"), chunkSizeWarningLimit: 5000 },
  });
  copyFileSync(join(work, "dist", "index.html"), join(dir, "dashboard.html"));
  console.log(join(dir, "dashboard.html"));
} finally {
  rmSync(work, { recursive: true, force: true });
}
