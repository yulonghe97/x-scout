---
title: Study an account
pain: You post every day and can’t tell what works, or why theirs does.
paste: "study @handle: which posts beat a normal one, what they share, and what I should copy."
by: yulonghe97
demo: https://artifact.cafe/a/study-an-account-b588m4
zh_title: 拆账号
zh_pain: 天天发帖，却说不清什么有效，也说不清别人为什么行。
zh_paste: "拆解 @账号：哪些帖子远超平时，有什么共同点，我该照做什么。"
---

Every post against a normal one, the kinds that win and the kinds that sink, and up to five moves with proof.

## Needs

One handle. Theirs to learn from, or your own to fix.

## Get

`node x.mjs @handle --days 60`. Under 30 posts, use 180 days. For the page, run the same command with `--json`: it reads the saved copy.

## Judge

1. Read the posts, then sort them into 4 to 6 groups by what a post **does**: "Rebuilds a paid product", "Recaps a live stream". Not by topic, and not by length. A group has at least 3 posts. What fits nowhere goes in "Other".
2. Count them with `--groups`.
3. The finding is the first row, with its number: "Rebuilding a paid product gets Replit 18× a normal post". If that group has under 5 posts, say so. Then move the post you were least sure about to its other group, and count again. If another group wins, pick a finding that holds both ways.
4. Write 3 to 5 moves. Each is something to do, one sentence on why, and the posts that prove it. Make one of them something to stop.

Say what you see in the posts. Do not explain the algorithm.

## In the chat

The chart and the table of the best five, the groups, then the moves. At the end, offer to write three posts with these moves in the user's own voice, and ask for their handle.

## Write

| Field | What |
|---|---|
| `title` | The finding |
| `groups`, `groupsTitle` | The groups, and the one that sinks, with its count |
| `posts` | Every post that is not `young`. `m` is `times` from the tool, `v` views, `b` saves, `g` the group. `name` is a label of two or three words, for the best five only. |
| `moves` | The moves, with the IDs of the posts that prove them |

## Later runs

Reads rows: no. Write `data.json` again and publish the same folder. Keys in the log are `try:<move ID>`. If a move is `yes`, offer three drafts that use it, in the user's own voice.
