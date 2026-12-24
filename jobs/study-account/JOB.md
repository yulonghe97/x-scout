# Study an account

For someone who posts every day and can't tell what works, or why it works for somebody else. Every post is measured against a normal one of the same account, so a big account and a small one can teach the same thing.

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

**Their own account:** say what to stop before what to do. A kind of post that takes an hour and sinks is worth more to know than a new idea.

## In the chat

The chart and the table of the best five, the groups, then the moves. At the end, offer to write three posts with these moves in the user's own voice, and ask for their handle. A draft holds no number, customer, or feature that the user did not give.

## The page

| Field | What |
|---|---|
| `title` | The finding |
| `groups`, `groupsTitle` | The groups, and the one that sinks, with its count |
| `posts` | Every post that is not `young`. `m` is `times` from the tool, `v` views, `b` saves, `g` the group. `name` is a label of two or three words, for the best five only. |
| `moves` | The moves, with the IDs of the posts that prove them |

Later: write `data.json` again and publish the same folder. Keys in the log are `try:<move ID>`. If a move is `yes`, offer three drafts that use it, in the user's own voice.
