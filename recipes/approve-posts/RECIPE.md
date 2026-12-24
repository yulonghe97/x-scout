---
title: Approve posts
pain: Drafts go back and forth in chat, and in the end nobody can say which version is approved.
paste: "write next week’s posts for @handle from what works there, and make a page where my client approves each one."
by: yulonghe97
demo: https://artifact.cafe/a/approve-posts-vue7sn
zh_title: 审稿
zh_pain: 稿子在聊天里来回改，最后没人说得清哪一版才是定稿。
zh_paste: "按 @账号 里真正有效的内容写下周的帖子，再做一个页面，让客户逐条通过。"
---

Next week the way it will look on X, day by day. The client says yes, or what to change, with no account. Each post shows why it is there: what its kind gets against a normal post.

## Needs

- The handle that the posts are for.
- True things to say: a launch, a customer's story, a number, a question that people ask. If the user has none ready, take them from their site, changelog and last posts, and say where each one comes from.
- Days and times. Without them: one post each weekday, at the hour of their best posts, in their time zone.

## Get

1. `node x.mjs @handle --days 60`, and the groups that win, as `recipes/study-account/RECIPE.md` says under "Judge".
2. Read their ten best posts again, for the voice.

## Judge

- Three to seven posts, and each one is of a kind that works there. `times` is the middle post of that kind, from `--groups`. With under 3 posts of that kind, leave `times` out.
- **Nothing is invented**: no number, customer, quote or feature that the user did not give. A post that needs a missing fact stays out, and you ask for the fact.
- Their voice: the same length, punctuation, and number of emoji and hashtags as their best posts. Often that is none.
- One idea in each post, at most 280 characters. A client must read the whole week in two minutes.

## Write

The page writes its own title from the count.

| Field | What |
|---|---|
| `who` | `name` and `handle`. `avatar`: leave it out, or put the image in as a `data:` address under 8 KB. |
| `zone` | The time zone, as "Europe/London" |
| `days`, `normal` | How many days you read, and the views of a normal post |
| `posts` | `id` is one short word, `t` is when it goes out, `text` is the post |
| `kind`, `times`, `proof` | What the post does, in two to four words. What this kind gets. The ID of the best post of this kind. |
| `image`, `alt` | A picture as a `data:` address under 100 KB, and what it shows |
| `changed` | After a change: what is different, in up to six words, as "Shorter, as you asked." |

## Later runs

Reads rows: no. This page runs on answers:

1. Read the log. `say:<post ID>` is `yes`, or what to change, or `open`. Read the comments too: they can point at one word.
2. Rewrite only the posts that need it. Give each one a new ID, as `mia-2`, and set `changed`. A post with a yes stays the same, word for word.
3. Publish the same folder: the link stays the same. Then answer each comment with what changed.

When every post has a yes, give the user the list with days and times. You never post, and you never schedule: "Post on X" opens X with the text in it.

These posts are not public yet. Suggest a password: the client still needs no account.
