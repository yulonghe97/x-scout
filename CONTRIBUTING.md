# Add a recipe

A recipe is one job with X data, in one folder. Your agent can make it for you. Paste this in the folder of a page you like:

```text
Turn this page into a recipe for https://github.com/yulonghe97/x-dashboards. Follow CONTRIBUTING.md, take my data out, and open a pull request.
```

## What goes in

```text
recipes/<verb>-<thing>/
  RECIPE.md      what it needs, how to get the data, how to judge it
  Page.tsx       the page, built from kit/
  sample.json    data that shows it at its best
  preview.png    the first screen, 1280 × 800, in the light theme
```

Copy the closest folder in `recipes/` and change it. `RECIPE.md` starts with these fields:

| Field | What |
|---|---|
| `title` | A verb and a thing, at most 24 characters |
| `pain` | One sentence that a person with the problem would say |
| `paste` | What people paste. The READMEs put "Use https://github.com/yulonghe97/x-dashboards to " before it. `about.paste` in `Page.tsx` is the two together. |
| `by` | Your GitHub name |
| `demo` | A live page, if you have one. Leave it out if you don't. |
| `zh_title`, `zh_pain`, `zh_paste` | The same three in Chinese. Without them, the Chinese README shows English. |

## What makes one good

- **It ends in an action.** Someone answers, approves, picks, or fixes something. A page to look at is not enough.
- **It looks like its job.** A launch is a line of time, a week of posts is a board. If your page looks like one that is already here, change that one instead.
- **`paste` works by itself.** Someone who has never seen this repo pastes it and gets the page.
- **`RECIPE.md` holds judgement.** What to leave out, what "good" means, what the numbers cannot tell. The steps are the easy part.

## Rules

- No private data. Use invented people, or public posts by companies. If anything is invented or changed, set `"sample": true` and say so in `source`. Links then stay on the page.
- A page shows `data.json` and what people click. It cannot call other sites.
- No new packages and no script files. Put a short command or a query in `RECIPE.md`, and say in words what your script did. If that is not enough, open an issue first.
- Nothing that spams, scrapes behind a login, or profiles private people.

## Before you open the pull request

```sh
node tools/check.mjs --write --build
```

It checks the folder, updates the lists in the READMEs, and builds every page. Then build your own page once more, click everything, and take `preview.png`: `references/new.md` has the commands, under "Before you show it".

If your idea is on the list "Nobody has built these yet" in the READMEs, take it off. Send one recipe in each pull request, with the picture in its description.

## No time to build it?

[Ask for a page](https://github.com/yulonghe97/x-dashboards/issues/new?template=idea.yml). Say what you do by hand today.
