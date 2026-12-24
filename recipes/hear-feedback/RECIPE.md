---
title: Hear feedback
pain: Hundreds of replies, and the five that matter are lost between jokes and praise.
paste: "read the replies to this post and tell me what people want: <link to a launch post>."
by: yulonghe97
demo: https://artifact.cafe/a/hear-feedback-q2ucaq
zh_title: 听反馈
zh_pain: 几百条回复，真正有用的五条淹没在玩笑和夸奖里。
zh_paste: "读这条帖子的回复，告诉我大家想要什么：<发布帖链接>。"
---

The replies sorted into themes with counts, real quotes, one thing to do for each, and a choice: act, watch, or skip.

## Needs

The link. Your own launch, or a rival's: their complaints are your opening.

## Get

`node x.mjs <link> --replies --max 800`. For the page, run the same command with `--json` too.

## Judge

Read every reply yourself. Do not sort by keywords: they miss "available for eu ppl?" and catch the wrong ones.

- 5 to 9 themes, one for each reply. Name each one the way a person would say it: "Can I sell what I make?", not "Monetization". Count them with `--groups`.
- Some replies say it with a picture. Open the image when the words alone don't tell you.
- The finding is the biggest complaint or the clearest wish about the thing itself, with its count. Not "Feedback summary".
- For each theme, one thing the user can do this week, in one sentence.
- Quotes stay word for word. Leave out insults and slurs.
- If you read under half of the replies, say that the rest can hold other themes.

## In the chat

1. What the post says, in one sentence. Its views, and how many replies you read.
2. The themes, from the tool. Under them, what to do about the three that matter most.
3. **Still waiting.** Up to ten questions that the author did not answer, the most useful first: the words, the link, and a draft. On the user's own post, these are people to answer today. On someone else's, they can be the user's first customers. If you don't know what the user makes, list the questions, and offer to write the answers.
4. **Would pay.** People who ask for the price, or say what they would pay for. Leave it out if there are none.

## Write

| Field | What |
|---|---|
| `title`, `pick` | The finding, and the ID of its theme, which opens first |
| `read`, `note` | How many replies you read. How many are in no theme, and why. |
| `themes` | Most replies first. `kind` is one of: complaint, worry, question, confusion, buying signal, praise. `so` is the thing to do. `n` and `likes` come from `--groups`. `cut` counts the insults that you left out. |
| `replies` | `a` the handle (leave it out on a page that anyone can open), `t` the words, `l` the likes, `th` the theme |

## Later runs

Reads rows: no. Write `data.json` again and publish the same folder. Keys in the log are `decide:<theme ID>` with `act`, `watch`, `skip` or `open`. Keep theme IDs the same between runs. For each `act`, offer to open an issue in the tracker the user has.
