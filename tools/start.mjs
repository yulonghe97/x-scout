#!/usr/bin/env node
// Starts a dashboard from a recipe: node tools/start.mjs find-customers ./my-dashboard
import { cpSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const home = fileURLToPath(new URL("..", import.meta.url));
const [name, out] = process.argv.slice(2);
const names = readdirSync(join(home, "recipes")).filter((n) => existsSync(join(home, "recipes", n, "Page.tsx")));
if (!out || !names.includes(name)) {
  console.error(`node tools/start.mjs <recipe> <new folder>\nRecipes: ${names.join(", ")}`);
  process.exit(1);
}
if (existsSync(out)) {
  console.error(`${out} already exists. Give a new folder.`);
  process.exit(1);
}
for (const f of ["App.tsx", "kit.tsx", "app.css", "components.json", ".artifact"]) cpSync(join(home, "kit", f), join(out, f), { recursive: true });
cpSync(join(home, "recipes", name, "Page.tsx"), join(out, "Page.tsx"));
cpSync(join(home, "recipes", name, "sample.json"), join(out, "data.json"));
console.log(`${out} is ready. data.json holds sample data in the right shape. Replace it with yours.`);
