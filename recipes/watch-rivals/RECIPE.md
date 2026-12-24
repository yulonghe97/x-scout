---
title: Watch rivals
pain: You hear about a rival’s launch from a customer, a week late.
paste: "watch these rivals: @rival1 @rival2 @rival3. Show what they shipped this week and what worked."
by: yulonghe97
demo: https://artifact.cafe/a/watch-rivals-ymzt32
zh_title: 盯竞品
zh_pain: 竞品发布了新东西，你一周后才从客户嘴里听说。
zh_paste: "盯住这几个竞品：@rival1 @rival2 @rival3。告诉我这周发了什么、什么有效。"
---

One lane for each rival, a circle for each post, and the three things that changed this week. Switch the circles from views to saves to see what people kept.

## Needs

3 to 8 handles. If the user names products, find the handles and confirm them.

## Get

`node x.mjs @one @two @three --days 60 --week`. For the page, run the same command with `--json`: it reads the saved copy.

## Judge

- The finding is the comparison that surprises: "B has a quarter of A's followers, and twice the views on a normal post".
- What changed: up to three posts from the last 7 days that change something for the user, as a launch, a price, or a new market. A holiday greeting is not news. If there are more, keep the ones that change what the user does next, and say how many you left out. If nothing changed, say so.
- The tool reads original posts only. A launch that an account reposted from its founder is not here. Say that.

## In the chat

The table from the tool, the changes with their links, and the post of the week that beat a normal one the most. For accounts to learn from, one line each: what works for them, with the post that proves it.

## Write

| Field | What |
|---|---|
| `title`, `pick` | The finding, and the ID of the post that it is about, which opens first |
| `accounts` | The account with the most-saved post first. `median` is `normal` from the tool, `per1k` and `week` are the same there. |
| `posts` | Every post that is not `young`. `m` is `times` from the tool, `v` views, `b` saves. |
| `week` | The changes. `title` says what changed in up to six words, `why` is one sentence with a fact from the post. |

## Later runs

Reads rows: no. Write `data.json` again and publish the same folder. First read the log: each `watch:<handle>` that is `yes` is an account to add. Check it against `^\w{1,15}$` before you use it.
