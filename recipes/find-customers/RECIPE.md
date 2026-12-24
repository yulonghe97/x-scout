---
title: Find customers
pain: You don’t know who your first customers are. They already said it in public, under a rival’s launch.
paste: "find customers for my product under this post: <link to a rival’s launch>. My product: <one sentence>."
by: yulonghe97
demo: https://artifact.cafe/a/find-customers-p9jtyl
zh_title: 抢客户
zh_pain: 不知道第一批客户在哪。其实他们已经在竞品的发布帖下面说出来了。
zh_paste: "在这条帖子下帮我找客户：<竞品发布帖链接>。我的产品：<一句话介绍>。"
---

A list of people to write to, each with their own words, why they fit, and a reply to edit. The page moves each one from "To write" to "Won".

## Needs

- One to three links to launch posts by rivals. If the user names a rival only, read its account and suggest its most-replied posts.
- What the product does, in a sentence or a URL. What it does **not** do matters as much. If you cannot ask, claim only what the user or their site says.
- The user's own @handle, if they have one. People who wrote to them and got no answer are the warmest.

## Get

1. `node x.mjs <link> --replies --json` for each rival post.
2. With an own handle: `node x.mjs @own --days 30 --json`, then `--replies --json` on each post that has replies. `answer` is empty for everyone whom the user did not answer. With no handle, tell the user that you could not check who was answered.

## Judge

Keep a person only if their own words name a need that the product meets today, or a question the user can answer.

- Leave out: people who work at the rival (read the bio), jokes, plain praise, brand accounts, accounts that post the same comment everywhere, and anyone the user already answered.
- Best first: wrote to the user and also shows up under a rival's post, then wrote to the user, then the clearest need.
- Stop when the need gets weak. Six good people beat twenty weak ones, and 20 is the most for one run.
- After a month, a reply feels odd. Keep an older one only if your answer still helps, and say its age in `why`.

## Write

The page writes its own title from the count.

| Field | What |
|---|---|
| `product` | The product's name |
| `run` | `at` as "24 Dec 2026, 09:15", `read` as the number of replies you read, `added` as the number of people |
| `id`, `t` | The reply's `id` and `t` |
| `handle`, `name`, `bio`, `place`, `followers` | From `by` of the reply |
| `by` | The handle of the account they replied to |
| `quote` | Their words without the @names at the start. Never shorten or fix them. |
| `avatar` | Leave it out, or put the image in as a `data:` address under 8 KB. Links to X's images do not load on artifact.cafe. |
| `need` | Two to four words: "Price too high" |
| `why` | One fact that makes this person worth a minute. Never guess at age, gender, health, money or politics. |
| `draft` | At most 280 characters, in the language they wrote in. Answer their words first. Say who you are: "I make …". End with a real question. |
| `warm` | `true` if they wrote to the user first |

Never claim a feature the user did not confirm. If the product cannot do what the person asks, the draft says so and asks what they would want. Each draft is different: the same text twenty times is spam.

You never send anything. The page opens X with the draft filled in, and the user presses the button.

## Later runs

Reads rows: yes. `kind: "lead"`, `key` and `data.id` are the reply ID. Keys in the log are `step:<reply ID>`. Never add a person twice, and never bring back one marked `skip`.

This page names people. Suggest a private link.
