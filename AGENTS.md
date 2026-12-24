# For agents

- To read X or write a report for someone, follow [SKILL.md](SKILL.md).
- `x.mjs` is one file with no dependencies, for Node 20 or later. Keep it that way.
- After a change, run `node --test`. Then run it as an agent's sandbox does, with no network: `codex sandbox -c 'sandbox_mode="workspace-write"' -- node x.mjs <post link>`. It must say what it needs, at once.
- [dashboard-anything](https://github.com/yulonghe97/dashboard-anything) has a copy of `x.mjs` in `tools/`. Change it here first. Then run `node tools/check.mjs --write` there.
- A public example has no handles of private people, and every number in it comes from a real run.
