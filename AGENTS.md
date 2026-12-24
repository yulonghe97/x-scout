# For agents

- To read X, answer a question about it, or make a page for someone, follow [SKILL.md](SKILL.md).
- To add or change a recipe, follow [CONTRIBUTING.md](CONTRIBUTING.md).
- `x.mjs` is one file with no dependencies, for Node 20 or later. Keep it that way: people use it alone.
- After a change, run `node --test` and `node tools/check.mjs --write --build`. The second one writes the lists in the READMEs and in SKILL.md from the recipes: don't edit those lists.
- After a change to `x.mjs`, run it as an agent's sandbox does, with no network: `codex sandbox -c 'sandbox_mode="workspace-write"' -- node x.mjs <post link>`. It must say what it needs, at once.
- A public example has no handles of private people. Every number in it comes from a real run, or the page says "with sample data".
