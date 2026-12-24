---
title: Check creators
pain: Creators charge by followers and show you their best post. You get the normal one.
paste: "check these creators before I pay them: @name1 @name2 @name3. Show the most I should pay for one post."
by: yulonghe97
demo: https://artifact.cafe/a/check-creators-ygufez
zh_title: KOL 验货
zh_pain: KOL 按粉丝数报价，给你看的是最好的一条，你买到的是普通的一条。
zh_paste: "付钱之前先帮我查这几个 KOL：@name1 @name2 @name3。算出一条帖子最多值多少钱。"
---

Each creator's last 30 days as dots, with a mark at the normal post, the most to pay for one, and a plan the team can approve.

## Needs

- The names. If the user has none, ask for the product and three accounts its buyers read, and start from those.
- What 1,000 views cost the user in ads, in dollars. If they don't know, use 20 and say it is a placeholder: the slider on the page changes it.

## Get

`node x.mjs @one @two @three --days 30`. For the page, run the same command with `--json`: it reads the saved copy.

## Judge

- The most to pay for one post is normal views ÷ 1,000 × that cost. The page calculates it.
- `posts` takes every post that is not `young`, as `[t, views, saves]`, in any order. Leave nothing out because it looks odd.
- Under 10 posts in 30 days is too few. Read 90 days, set `days` for all of them, and say so.
- `pick` marks up to three. Keep the creators whose saves for each 1,000 views reach the middle of the list. Of those, take the ones with the most normal views for each follower.
- `note` is one comparison that surprises: two creators with about the same followers and very different normal posts. If no two are close, say how far one creator's best post is from their normal one. Calculate it from `data.json`.
- `avatar`: leave it out, or put the image in as a `data:` address under 8 KB. Links to X's images do not load on artifact.cafe.

Tell the user the limit of this: it shows what a normal post reached, not what a paid one will reach.

## In the chat

The finding, then the table from the tool with one more column: the most to pay for one post. Then who to pick, and why.

## Later runs

Reads rows: yes. `kind: "creator"`, `key` and `data.handle` are the handle. Keys in the log: `price:<handle>`, `pick:<handle>`, `cpm`, and `plan`, which is `approved` or `open`.

This page puts a price on named people. Suggest a private link, and never publish it with real names for everyone.
