# Add a job

A job is a work task that an agent can do with X data. Your agent can write it for you. After a useful run, paste this:

```text
Turn what we just did into a job for https://github.com/yulonghe97/x-scout. Follow CONTRIBUTING.md, take my data out, and open a pull request.
```

## What we look for

- Someone already does this by hand. Link to them, or describe how you did it before. "A dashboard of my mentions" isn't a job. "Find who asked for a price and got no answer" is.
- Someone acts on the result. They write to a person, approve a draft, pick an option, or fix a bug.
- It explains how to judge: what to leave out, what counts as good, and what the numbers don't show. We care about this more than the steps.
- You've run it on real accounts. Say how much it read and what came back.

## Add one line

This is enough for most ideas. Add a row to the second table in [SKILL.md](SKILL.md), and add the prompt to "More prompts" in both READMEs. If you don't write Chinese, put the English line in README.zh-CN.md.

## Add a folder

```text
jobs/<verb>-<thing>/
  JOB.md         what it needs, where to look, how to judge, what a good answer is
```

Copy the closest `JOB.md` and change it. Link to it from SKILL.md and from both READMEs.

You can add a page if someone else has to act on the answer, or if people will work through it over several days. It needs these three files next to `JOB.md`. [references/page.md](references/page.md) explains how to build it.

```text
  Page.tsx       the page, built from kit/
  sample.json    data that shows it at its best
  preview.png    the first screen, 1280 × 800, in the light theme
```

## Rules

- No private data. Use invented people, or public posts by companies and by people who post for work. If you invented or changed anything, set `"sample": true` and say so in `source`.
- A page shows `data.json` and saves what people click. It can't call other sites or add packages.
- We don't accept jobs that spam people, scrape behind a login, or profile private individuals.
- `node tools/check.mjs --build` has to pass.

If you only have an idea, [open an issue and tell us what you do by hand today](https://github.com/yulonghe97/x-scout/issues/new?template=idea.yml).
