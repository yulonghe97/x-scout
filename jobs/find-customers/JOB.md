# Find customers

For someone who has a product and needs the next ten people to talk to. People who are unhappy with a rival say so in public, and the rival answers them in public. So the rival's replies are a list.

## Needs

- One to three rivals. If the user has none, ask what people use today, and search the web for the names.
- What the product does, in a sentence or a link. What it does **not** do matters as much. If you can't ask, claim only what their site says.
- The user's own @handle, if they have one.

## Where to look, best first

1. **People that the rival answers.** Find its help account with a web search, as "<rival> support on X". Many companies answer from their main account too, so read both: `node x.mjs @RivalHelp @Rival --answered --days 14`. All of them make one list. Fewer than 20 people? Read it again with `--days 90`. If the account is the founder's own, it mostly answers friends and other founders: look at the first twenty, and if no customer is among them, go to 3.
2. **The user's own posts.** `node x.mjs @own --days 30`, then `--replies` on each post that has some. Whoever asked and got no answer is the warmest of all.
3. **Replies under a rival's launch or price change.** Read the rival's account, or search the web for the link. Then `node x.mjs <link> --replies --max 800`. If a big platform launched the same thing, start with the replies there: people say what they can't do with it.
4. **People who reposted a rival's launch**, with `--reposts`. They like the idea and said nothing about it, so this only fills a short list.

Leave out the replies under news about the rival. Investors and other vendors talk there, not customers. But if the rival was sold, or changed its prices this month, tell the user: it is a reason to write to people now.

Start with 1. Go on until you have ten good people, or nothing is left.

## Judge

First sort everybody by what hurts, and count them with `--groups`. The biggest group that the product solves is the finding: it also tells the user what to write on their site.

Then choose people. Keep one only if their own words name a need that the product meets today, or a question that the user can answer.

- **Best first:** says they may leave, or asks what else there is, or what a plan costs. Then someone who waits for days. Then the clearest need.
- Before you answer, search what you read for "alternative", "switch", "leave", "cancel", and "price", in the languages that people use there. Each hit is in your list, or you know why not.
- Read the bio. A person who runs a shop, a team, or clients is worth more than one who bought a T-shirt. `--replies` doesn't print bios: run it again with `--saved --json`, and read `by.bio` for the people that you choose.
- Leave out: people who work at the rival, customers of the rival's customers, jokes, plain praise, accounts that post the same words everywhere, and anyone the user already answered.
- Ten good people beat thirty weak ones. Stop when the need gets weak.
- After a month a message feels odd. Keep an older one only if the answer still helps, and say its age.

## Write the first line

Not a sales message. Start with the answer to what they said, in their language, with something that helps even if they never buy. Leave out sympathy and praise: "three days is a lot" tells them nothing. Say who the user is. End with a question that is easy to answer. At most 280 characters.

Never claim a feature that the user did not confirm. If the product can't do what the person needs, the line says so and asks what they would want. Each line is different: the same text ten times is spam.

## In the chat

1. The finding with its count: "16 of the 56 people that @RivalHelp answered in two weeks have money on hold."
2. The groups, from the tool.
3. Up to ten people: who they are, their words, the link, why them, the first line.
4. How much you read, and what is missing.

You never send anything. The user opens the link and writes.

## The page

A list of people, each with their words, why they fit, and a reply to edit. It moves each one from "To contact" to "Won". Two people can share it.

| Field | What |
|---|---|
| `product` | The product's name |
| `run` | `at` as "24 Dec 2026, 09:15", `read` as the number of posts and replies you read, `added` as the number of people |
| `id`, `t` | The post's `id` and `t` |
| `handle`, `name`, `bio`, `place`, `followers` | From `by` |
| `by` | `answeredBy`: the account that they wrote to. For a post of their own, their own handle. |
| `quote` | Their words without the @names at the start. Never shorten or fix them. |
| `avatar` | Leave it out, or put the image in as a `data:` address under 8 KB. Links to X's images do not load on artifact.cafe. |
| `need` | Two to four words: "Money on hold" |
| `why` | One fact that makes this person worth a minute. Never guess at age, gender, health, money, or politics. |
| `draft` | The first line |
| `warm` | `true` if they wrote to the user first |

Each day: rows with `kind: "lead"`. `key` and `data.id` are the post's ID. Keys in the log are `step:<post ID>`. Never add a person twice, and never bring back one marked `skip`.

This page names people. Suggest a private link.
