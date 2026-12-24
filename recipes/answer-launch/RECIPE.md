---
title: Answer your launch
pain: Your launch gets hundreds of replies. The one who wants to pay waits between the jokes, and leaves.
paste: "show me who still waits for an answer under my launch: <link to your post>. My product: <one sentence>."
by: yulonghe97
demo: https://artifact.cafe/a/answer-your-launch-9y9xrp
zh_title: 接住发布
zh_pain: 发布帖下面几百条回复。想付钱的那个人夹在玩笑中间，没等到回答就走了。
zh_paste: "看看我的发布帖下面还有谁在等回答：<你的帖子链接>。我的产品：<一句话介绍>。"
---

Everyone who asked something under your post and got no answer, each with an answer to edit. Two people can share the work: "I'll take it" shows who has which one.

## Needs

- The link to the user's own post. For a rival's post, use `find-customers`.
- What the product does today, its price, and what it does **not** do. A website is enough: read it.
- Other accounts that answer for the user, as a founder or a colleague.

## Get

`node x.mjs <link> --replies --max 800 --json`. `answer` is what the author said to that person. If a colleague answered, that is a reply by the colleague with `to` = the ID of the question.

## Judge

Read every reply. Do not sort by keywords. `kind` is one of:

| `kind` | They |
|---|---|
| `buy` | ask for a price, a plan, an invoice, or a way to start |
| `bug` | tried it, and something failed |
| `question` | ask how it works, or if it can do something |
| `worry` | doubt that it is needed, safe, or worth it |

- Everything else goes in `rest`: praise, jokes, insults, spam, an emoji, the author's own replies.
- "Thanks!" under a question is not an answer. Keep the person in the list, and leave `answer` out.
- One person with three replies counts once. Keep the reply that needs the answer.

## Write

The page writes its own title from the count, and it sorts: `buy`, `bug`, `question`, `worry`, then the longest wait.

| Field | What |
|---|---|
| `product` | The product's name |
| `post` | `id` and `t` of the launch |
| `run` | `at` as "24 Dec 2026, 09:15". `read` is the number of replies you read, `added` how many of them wait. `views` of the post. `rest` is a list with only the `t` of each reply that needs no answer. |
| `replies` | `id`, `t`, `handle`, `name`, `followers`, `kind`, and `text`: their words without the @names at the start, never shortened or fixed |
| `answer` | What the user already said. Leave it out if there is nothing. |
| `draft` | For each one without an `answer`. At most 280 characters, in the language they wrote in. The first sentence answers. |

A draft claims only what the user or their site says. If the answer is no, it says no. If you don't know, leave a gap that the user can see, as "[price for 14 people?]". Each draft is different: the same text nine times is spam.

You never send anything. The page opens X with the draft filled in, and the user presses the button.

## Later runs

Reads rows: yes. On launch day, offer one run each hour. The page can stay open: new people appear in it.

- `kind: "reply"`, `key` is the reply ID, `data` has the fields of one of `replies`. Someone who wrote since the last run.
- `kind: "answer"`, `key` is the reply ID, `data` is `{"answer": "…"}`. The user answered it on X since the last run.
- The `run` row holds `views` and the full new `rest` too.

Keys in the log: `step:<reply ID>` is `sent`, `skip` or `todo`. `take:<reply ID>` is the name of the person who has it. Never bring back a `skip`. If one is `sent` and X shows no answer after an hour, tell the user.

This page names people. Suggest a private link or a password.
