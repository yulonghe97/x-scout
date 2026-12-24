# Add a job

A job is something that people do for work, done with X data and an agent. Your agent can write it. Paste this after a run that helped you:

```text
Turn what we just did into a job for https://github.com/yulonghe97/x-scout. Follow CONTRIBUTING.md, take my data out, and open a pull request.
```

## What makes one good

- **Somebody does it by hand today.** Link to them, or say how you did it before. "A dashboard of my mentions" is not a job. "Find who asked for a price and got no answer" is.
- **It ends in an action.** Someone writes, approves, picks, or fixes something.
- **It needs more than the reader.** The reader brings posts. The job adds a web search, a judgement, a tool, or a schedule.
- **It holds judgement.** What to leave out, what "good" means, what the numbers can't tell. The steps are the easy part.
- **You ran it on real accounts.** Say how much it read, and what came back.

## Small: one line

Add a row to the second table in [SKILL.md](SKILL.md), and the prompt that people paste to "More prompts" in both READMEs. If you don't write Chinese, leave the English line there. This is enough for most ideas.

## Bigger: a folder

```text
jobs/<verb>-<thing>/
  JOB.md         what it needs, where to look, how to judge, what a good answer is
```

Copy the closest `JOB.md` and change it. Link it from SKILL.md and from both READMEs.

A page is optional. Add one when somebody else must act on the answer, or when people work through it for days. Then these three files go beside `JOB.md`, and [references/page.md](references/page.md) says how to build it:

```text
  Page.tsx       the page, built from kit/
  sample.json    data that shows it at its best
  preview.png    the first screen, 1280 × 800, in the light theme
```

## Rules

- No private data. Use invented people, or public posts by companies and by people who post for their work. If anything is invented or changed, set `"sample": true` and say so in `source`.
- A page shows `data.json` and what people click. It can't call other sites. No new packages.
- Nothing that spams, scrapes behind a login, or profiles private people.
- `node tools/check.mjs --build` passes.

## Only an idea?

[Tell us what you do by hand today](https://github.com/yulonghe97/x-scout/issues/new?template=idea.yml).
