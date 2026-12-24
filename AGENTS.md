# For agents

- To do a job with X data for someone, follow [SKILL.md](SKILL.md).
- To add or change a job, follow [CONTRIBUTING.md](CONTRIBUTING.md).
- `x.mjs` is one file with no dependencies, for Node 20 or later. Keep it that way: people use it alone.
- After a change, run `node --test` and `node tools/check.mjs --build`.
- After a change to `x.mjs`, run it as an agent's sandbox does, with no network: `codex sandbox -c 'sandbox_mode="workspace-write"' -- node x.mjs <post link>`. It must say what it needs, at once.
- A public example has no handles of private people. Every number in it comes from a real run, or the page says "with sample data".
