# X Scout

**Send your agent to X to find customers, posts worth answering, and what really works.**

No API key and no login. It reads and thinks. You write, and you press the button.

![One line goes in. A list of people with money on hold, ten posts to answer, and what works for an account come out.](docs/hero.gif)

[简体中文](README.zh-CN.md)

## Start here

Copy this to Claude Code, Codex, Cursor, or any agent that can run commands. Fill in the two gaps:

```text
Use https://github.com/yulonghe97/x-scout to find people on X who are unhappy with <a rival> and
could be my customers. I make <one sentence>.
```

That is the whole setup. Your agent reads this repo, asks at most three questions, and answers in the chat. If it asks to use the network, say yes.

## Four jobs, and what came back

Each one is a real run from 24 December 2026.

### 1. Find customers

People complain to a company in public, and its help account answers them in public. So the replies of your rival's help account are a list of people to talk to.

The line above does this. We ran it for somebody who sells another way to take payments:

> **16 of the 56 people that @ShopifySupport answered in two weeks have money on hold.**

| What hurts | People |
|---|---:|
| Money on hold, or payments switched off | 16 |
| Fake shops on the platform | 16 |
| Locked out, or the shop is closed | 10 |
| Waits for days for an answer | 7 |

Then come the people to write to first, each with their own words, why them, and a first line to edit:

| They say | Why them | A first line to edit |
|---|---|---|
| Payouts were put on hold today. Are Klarna, PayPal and Stripe the same? | Asks what else there is | They can all hold money, and the reasons differ. I make a payments tool, so I know these rules. What reason did they give you? |
| Day three of automatic answers about a loan. Thinks about going back to the tool they had before. | Says that they may leave | Three days is a lot when money is stuck. If you do go back, export your orders first. What did they promise you on day one? |

A quieter rival still gives some. Mailchimp's two accounts answered 28 people in three months, and six of them were worth a message.

**Works together:** web search finds the help account. The reader gets everyone it answered. Your agent reads their words and bios, and picks.

[How it decides](jobs/find-customers/JOB.md) · [As a page, with invented people](https://artifact.cafe/a/find-customers-p9jtyl) · People already do this with paid tools: [1](https://x.com/chrispisarski/status/2085846429956763655), [2](https://x.com/jasonzhou1993/status/2104526470760792424)

### 2. Ten posts to answer this morning

Answers under other people's posts get you known. But it takes an hour of scrolling to find ten where you have something to say.

```text
Use https://github.com/yulonghe97/x-scout to find ten posts from the last 48 hours that I should
answer today. I’m @handle, and I know a lot about <subject>.
```

It reads who you follow, picks 40 of them, reads what they posted in two days, and then reads the replies, to see what is still missing. This run was for somebody who makes a tool for coding agents. It took 150 posts down to ten. Three of them:

| Post | Why now | What to add |
|---|---|---|
| [@Dimillian](https://x.com/Dimillian/status/2135648601242317032), 72K followers | 30,388 views, 8 replies | Someone asks if you can change the model halfway and go on where the last agent stopped. Nobody answered. Say what has to be on disk for that to work. |
| [@pauliusztin_](https://x.com/pauliusztin_/status/2136031628590014852), 3.8K followers | One hour old, and the author answers | This one is about articles, where three reviews are enough. Say how many your code gets, and what the last one still finds. |
| [@LandseerEnga](https://x.com/LandseerEnga/status/2135422459742675046), 3.6K followers | Leaves the feed in 7 hours | Everyone there says “verification” and nobody says what that is. Name the three things you check. |

You get the point to make, not a reply to paste. X published the code of its feed, and it [tells the reply scorer when a reply was pasted](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L63). It also [drops posts after 48 hours](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/home-mixer/params/config.rs#L42), so older ones are left out.

**Works together:** the reader gets the people and their posts. Your agent finds what nobody said yet. A schedule runs it each morning, and a page keeps the list on your phone.

[How it decides](jobs/ten-posts/JOB.md) · [As a page](https://artifact.cafe/a/ten-posts-to-answer-rfl0jz) · People already do this by hand: [1](https://x.com/itsmarcosruiz/status/2047298062541005149), [2](https://x.com/KinGao476942/status/2112198262661017812)

### 3. Posts close to the one you just published

You post something. In the next hours, the right people are talking about the same thing under other posts.

```text
Use https://github.com/yulonghe97/x-scout on the post I just published: <link>. Find up to ten
posts from the last 48 hours about the same thing, where I can add something.
```

We tried it on [a post that asks](https://x.com/zachlloydtweets/status/2135463698177081574) if you should build your own version of a tool or keep paying for it. It read 257 posts from 64 accounts. Six were really close, and five of those react to one post that everybody was talking about. Two of the six:

| Post | Why now | What to add |
|---|---|---|
| [@bentlegen](https://x.com/bentlegen/status/2135730579077259387), 16K followers | 9 replies, and the author answers | Someone asks if people with agents will get to “good enough to not pay”. The author doesn't know. Name one tool where they did, or did not, and the cost that decided it. |
| [@nrmehta](https://x.com/nrmehta/status/2135826706980368586), 39K followers | One reply | It says that customers will get the value, not the companies that sell software. Give the buyer's side: one tool that you stopped paying for, and one that you kept. |

It says six, because there were six. It does not fill the list.

**Works together:** web search finds who writes about a subject, mostly through old posts. The reader gets what those people, and the people you follow, say today.

[How it decides](jobs/ten-posts/JOB.md)

### 4. Take an account apart

Somebody in your field does well, and you can't say why. Or you post every day, and you can't say what works.

```text
Use https://github.com/yulonghe97/x-scout to study @handle: which posts beat a normal one, what
they share, and what I should copy.
```

> **Rebuilding a paid product gets Replit 18× a normal post.**
> 133 posts in 60 days. A normal one gets 7,730 views.

| What the post does | Posts | The middle one |
|---|---:|---:|
| Rebuilds a paid product | 4 | **18×** |
| Says what they believe | 11 | 1.1× |
| Launches a feature | 45 | 1.1× |
| Tells a customer's story | 16 | 1.0× |
| Company news | 22 | 1.0× |
| Recaps and live streams | 30 | 0.7× |

Then come three to five things to copy and one to stop, each with the posts that prove it.

**Works together:** the reader measures every post against a normal one. Your agent sorts them by what they do. The reader counts, so the numbers are right.

[How it decides](jobs/study-account/JOB.md) · [As a page](https://artifact.cafe/a/study-an-account-b588m4) · [Somebody did this with 60 accounts](https://x.com/HanZhang415188/status/2109608094972211302)

## Ten more to paste

**Check a creator before you pay**

```text
Use https://github.com/yulonghe97/x-scout to check @name1 @name2 @name3 before I pay them for a
post: what a normal post gets, how much is ads, which numbers look odd, and the most I should
pay.
```

**Sort the replies under your launch**

```text
Use https://github.com/yulonghe97/x-scout to read every reply under <link to my launch>. Tell me
who wants to buy, who found a bug, and who still waits for an answer.
```

**Hear what a rival's customers ask for**

```text
Use https://github.com/yulonghe97/x-scout to read the replies under <link to a rival's launch>,
count what people ask for, and tell me what I should build first.
```

**Write your launch post**

```text
Use https://github.com/yulonghe97/x-scout to compare these launches: <link> <link> <link>. What
did the best one do that the others did not? Then write mine and its first comment. I launch
<one sentence>.
```

**Find topics that work in your field**

```text
Use https://github.com/yulonghe97/x-scout to read the last 30 days of @one @two @three and give
me ten topics that beat their normal posts, each with an angle that only I have. I work on
<one sentence>.
```

**Fix your own account**

```text
Use https://github.com/yulonghe97/x-scout to study my account @handle: what to stop, what to do
more, and three drafts for this week in my voice.
```

**Get a morning brief**

```text
Use https://github.com/yulonghe97/x-scout each morning at 8 to read what @one @two @three posted
since yesterday. Tell me the five things I should know, with links.
```

**Watch rivals**

```text
Use https://github.com/yulonghe97/x-scout every Monday to tell me what @rival1 and @rival2
shipped last week, and what people complained about.
```

**Prepare a call**

```text
Use https://github.com/yulonghe97/x-scout to prepare me for a call with @handle: what they care
about this month, and three questions that only somebody who reads them would ask. I am
<one sentence>.
```

**Find small accounts to know**

```text
Use https://github.com/yulonghe97/x-scout to go through who @bigname follows, and find 20 people
with 1,000 to 20,000 followers who post about <subject> and answer people.
```

## When it should last longer than a chat

Say "as a page", and you get a link that works on your phone. Tick off the posts that you answered. Move a customer to "Talking", and your colleague sees it. Leave a comment on one word. Tomorrow your agent reads what you ticked, skipped and said, and the same link has the next ten.

<a href="https://artifact.cafe/a/ten-posts-to-answer-rfl0jz"><img src="jobs/ten-posts/preview.png" alt="Ten posts to answer, each with what to add and the hours that it has left" width="100%"></a>

The link comes from [Artifact Cafe](https://artifact.cafe), which we make. You don't need it. Say "as a file", and you get one HTML file that opens in any browser.

## Use the reader alone

It is one file with no dependencies, and it works without an agent:

```sh
npx github:yulonghe97/x-scout @Replit --days 60            # every post against a normal one
npx github:yulonghe97/x-scout @ShopifySupport --answered   # who it answers, and what they said
npx github:yulonghe97/x-scout @Replit --following          # who it follows, with their bios
npx github:yulonghe97/x-scout @one @two @three --new 48    # what they posted in two days
npx github:yulonghe97/x-scout <post link> --replies        # the replies, and who got no answer
```

`--json` gives data, and `--help` lists the rest.

## Good to know

- **It can't search X by keyword.** Your agent's web search finds the names. The reader gets what they say now.
- **Normal is the middle post.** One hit can't hide ten that nobody saw.
- **It says what it did not read.** X shows only some replies without a login, and the free service behind this gets busy. Run the same command again, and it continues where it stopped.
- **It never posts, follows, or messages anyone.**
- **Pages with real names stay yours.** Your agent asks before it publishes anything.

To keep it, run `npx skills add yulonghe97/x-scout`. Then say "ten posts for today" with no link to this repo.

## Add a job

Do you do something with X by hand every week? [Make it a job](CONTRIBUTING.md). One line is enough, and your agent can write it. Or [tell us about it](https://github.com/yulonghe97/x-scout/issues/new?template=idea.yml).

## Thanks

X posts come through [FxTwitter](https://github.com/FxEmbed/FxEmbed), a free service by volunteers. Please be kind to it.

MIT
