# Ten posts to answer

For someone who wants the right people to know them, and has half an hour a day. A good answer under somebody else's post reaches people that their own posts don't reach yet. The slow part is to find the posts, and to see what nobody said there yet. You do that part. They write.

Two ways in:

- **Each morning:** posts by the people around them.
- **Right after they post:** posts on the same subject, while theirs is new. Start from its link.

## Needs

- What they know more about than most people, in a sentence: "I make a tool for teams that run coding agents". Ask what they can bring: a number, a case, a mistake.
- Their @handle. With no handle, or one that follows few people, ask for one to three accounts that the right people follow.

If you can't ask: the handle is in the link of their post, and the subject is in the post or in their bio.

## 1. Make the circle, once

1. `node x.mjs @handle --following`. With other accounts, do it for each one: people that two of them follow come first.
2. Choose about 40 by their bios. They work on the subject, they are people and not brands or news, and they are of three sizes: a third like the user or smaller, a third some times bigger, a third much bigger. Small ones answer back. Big ones have the readers.
3. **For a new post,** also search the web for `site:x.com <the subject>`, in two or three different wordings. The posts that come up are old, but their authors are the right people. Add 10 to 20 of them.
4. Save the handles in one line, as `x-circle.txt` in the user's folder. The next run starts at step 2.

## 2. Read the last two days

`node x.mjs @one @two … --new 48`. Forty accounts take about a minute. Read everybody in one run, and for more than 50 add `--seconds 200`.

## 3. Choose

Take about 15, then read what is already under each one: `node x.mjs <link> --replies --max 60`, two at a time. Keep at most ten, and no more than ten a day. Part 4 says why. A post stays only if all of this is true:

- **The user has something to add:** a number, a case, an answer, a reason why not. If the best you can find is "great post", leave it out.
- **There is time.** X drops a post from the feed after 48 hours. Leave out what is older than 40.
- **There is room:** under 30 replies, or a good question among the first ones that nobody answered. X shows only some replies without a login, so say "no answer that I can see".
- **The author answers people:** the list says how many a day, and the replies say how many here. Or the post is so new that nobody knows yet.

Leave out jokes, politics, giveaways, "comment and I'll send it", and ads. At most two by one author, and at least three from accounts of about the user's size. The fastest posts are at the top of the list because their authors are the biggest: that alone is no reason.

**For a new post,** also ask: would a reader of this one want to read the user's? Then it is close. Five close ones are better than ten. Say how many there are, and don't fill the list. If several of them quote the same post, name that one first, even when it is too crowded to answer: it is what everybody talks about. Never drop the user's link under any of them. This works best on the day they post.

## 4. Say what to add

One or two sentences for each: the question that nobody answered, or the point that nobody made, and what the user has to bring for it. "Someone asks if you can change the model halfway. Nobody answered. Say what has to be on disk for that to work."

**Don't write the reply.** Say why, once, if they ask:

- X's own code [tells its reply scorer when a reply was pasted](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L63).
- The scorer also sees [how many replies the account sent in the last 24 hours, and how many people blocked it](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L48-L62).
- It has labels for [machine-made posts and for replies that come too fast](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/abuse-enforcement-service/service-lib/rules/enforcement_post.yaml#L39), and each one stays for 30 days.
- People see it too.

If they still want a draft, ask for the fact first: a number, a case. Then write one around that fact, short, in their voice.

## In the chat

A table, the best first: the post with its link and its author's size, why now, what to add. Above it, one line: how many posts you read, from how many accounts. Below it, whom you could not read.

## The page

The same ten as a list to work through on a phone, with the hours that each one has left.

| Field | What |
|---|---|
| `run` | `at` as "24 Dec 2026, 08:00", `t` the same moment in seconds, `read` as the number of posts, `accounts`, `added` |
| `id`, `t`, `views`, `replies` | From the post |
| `handle`, `name`, `followers` | From its `by` |
| `text` | The first 300 characters |
| `why` | Why now, in one sentence with a fact |
| `add` | What to add |

Each day: rows with `kind: "post"`, `key` and `data.id` are the post's ID. Keys in the log are `post:<ID>` with `done`, `skip` or `todo`. Old posts leave the page by themselves. Read the skips before you choose: three skips of one author, or of one subject, and it leaves the circle.
