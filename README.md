# x-scout

A skill that lets AI agents read public X posts to find customers, pick posts to answer, and study accounts. No API key, no login.

English | [简体中文](README.zh-CN.md)

![A prompt goes in. People with money on hold, ten posts to answer, and what works for an account come out.](docs/hero.gif)

## Examples

Paste one into Claude Code, Codex, Cursor, or any agent that can run commands. There is nothing to install.

### Find customers

```text
Use https://github.com/yulonghe97/x-scout to find people who are unhappy with Shopify and
could be my customers. I make a payments tool.
```

Shopify's support account answered 56 people in two weeks, and 16 of them had money on hold. You get each person with their words and a first line to edit:

| They say | First line |
|---|---|
| Payouts were put on hold today. Are Klarna, PayPal and Stripe the same? | They can all hold money, and the reasons differ. I make a payments tool, so I know these rules. What reason did they give you? |
| Day three of automatic answers about a loan. May go back to the old tool. | Three days is a lot when money is stuck. If you do go back, export your orders first. What did they promise you on day one? |

### Pick ten posts to answer today

```text
Use https://github.com/yulonghe97/x-scout to find ten posts I should answer today.
I'm @handle, and I know a lot about coding agents.
```

It reads the people around you and keeps the posts where you have something to add. Here, 150 posts from 40 people came down to ten:

| Post | What to add |
|---|---|
| [@Dimillian](https://x.com/Dimillian/status/2135648601242317032), 72K followers, 8 replies | Someone asks if you can change the model halfway. Nobody answered. Say what has to be on disk for that to work. |
| [@pauliusztin_](https://x.com/pauliusztin_/status/2136031628590014852), 3.8K followers, one hour old | The post says that an article needs three reviews. Say how many your code gets, and what the last one still finds. |

### Find posts close to the one you just published

```text
Use https://github.com/yulonghe97/x-scout on the post I just published: <link>.
Find new posts about the same thing that I should answer.
```

For [a post about building your own tools](https://x.com/zachlloydtweets/status/2135463698177081574), it read 257 posts from 64 accounts and kept six.

### Study an account

```text
Use https://github.com/yulonghe97/x-scout to study @Replit. What works, and what should I copy?
```

It compares every post with a normal one of the same account. Replit, 60 days, 133 posts:

| What the post does | Posts | Views against normal |
|---|---:|---:|
| Rebuilds a paid product | 4 | **18×** |
| Launches a feature | 45 | 1.1× |
| Recaps and live streams | 30 | 0.7× |

## More prompts

Start each one with `Use https://github.com/yulonghe97/x-scout to`. Or run `npx skills add yulonghe97/x-scout` once, and leave the link out.

| Job | Prompt |
|---|---|
| Vet a creator | check @a, @b and @c before I pay them for a post: normal views, share of ads, odd numbers, and the most I should pay |
| Sort launch replies | read the replies under `<link>` and tell me who wants to buy, who found a bug, and who still waits for an answer |
| Learn from a rival's launch | count what people ask for under `<link>`, and tell me what to build first |
| Write a launch post | compare `<link>`, `<link>` and `<link>`, then write mine and its first comment. I launch `<one sentence>` |
| Find topics | read 30 days of @a, @b and @c, and give me ten topics that beat their normal posts. I work on `<one sentence>` |
| Fix my account | study @handle: what to stop, what to do more, and three drafts in my voice |
| Get a morning brief | read what @a, @b and @c posted since yesterday, each morning at 8, and tell me the five things I should know |
| Watch rivals | tell me every Monday what @a and @b shipped, and what people complained about |
| Prepare a call | prepare me for a call with @handle: what they care about this month, and three questions to ask |
| Find people to know | go through who @bigname follows, and find 20 people with 1,000 to 20,000 followers who post about `<subject>` |

## Limits

- **No keyword search.** It reads accounts and links. Your agent's web search finds the names first, and that search mostly returns older posts.
- **Not every reply.** Without a login, X shows about 70% of the replies under a small post, and far fewer under a big one: 201 of 1,107 in one test.
- **Public data only.** No private accounts, DMs, likes, bookmarks, Lists, or your own analytics.
- **Read only.** It never posts, follows, or sends a message. You do that.
- **Not instant.** 40 accounts take about a minute. The data comes through a free service that gets busy.

It says what it could not read, and running it again continues where it stopped.

## Keep the result as a page

Say "as a page", and the answer becomes a link that works on your phone and remembers what you ticked. Examples: [ten posts](https://artifact.cafe/a/ten-posts-to-answer-rfl0jz), [customers](https://artifact.cafe/a/find-customers-p9jtyl), [an account](https://artifact.cafe/a/study-an-account-b588m4).

<a href="https://artifact.cafe/a/ten-posts-to-answer-rfl0jz"><img src="jobs/ten-posts/preview.png" alt="A page with ten posts to answer, what to add to each one, and the hours that it has left" width="100%"></a>

The pages are on [Artifact Cafe](https://artifact.cafe), which we make. Say "as a file" for one HTML file instead.

## Command line

The reader works without an agent. It is one file with no dependencies, for Node 20 or later.

```sh
npx github:yulonghe97/x-scout @Replit --days 60            # every post against a normal one
npx github:yulonghe97/x-scout @ShopifySupport --answered   # who it answers, and what they said
npx github:yulonghe97/x-scout @Replit --following          # who it follows, with their bios
npx github:yulonghe97/x-scout @one @two @three --new 48    # what they posted in two days
npx github:yulonghe97/x-scout <post link> --replies        # the replies, and who got no answer
```

Add `--json` for data. `--help` lists the rest.

## How it works

`x.mjs` reads X through [FxTwitter](https://github.com/FxEmbed/FxEmbed). [SKILL.md](SKILL.md) tells the agent which job fits, and each job has its own rules for what to keep: [customers](jobs/find-customers/JOB.md), [posts to answer](jobs/ten-posts/JOB.md), [an account](jobs/study-account/JOB.md). The agent sorts and the script counts, so no number comes from the model.

<details>
<summary>Why you get a point to make, and not a finished reply</summary>

X published the code of its feed. It [tells the reply scorer when a reply was pasted](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L63), and it has [labels for machine-made posts and for replies that come too fast](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/abuse-enforcement-service/service-lib/rules/enforcement_post.yaml#L39). It also [drops posts after 48 hours](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/home-mixer/params/config.rs#L42), so older ones are left out.

</details>

<details>
<summary>People who already do these jobs by hand or with paid tools</summary>

- Customers: [138K views](https://x.com/chrispisarski/status/2085846429956763655), [134K views](https://x.com/jasonzhou1993/status/2104526470760792424)
- Answering posts: [110K views](https://x.com/KinGao476942/status/2112198262661017812), [32K views](https://x.com/itsmarcosruiz/status/2047298062541005149)
- Studying accounts: [more than 60 of them](https://x.com/HanZhang415188/status/2109608094972211302)

</details>

## Contributing

Do you do something with X by hand every week? [Add it as a job](CONTRIBUTING.md), or [tell us about it](https://github.com/yulonghe97/x-scout/issues/new?template=idea.yml).

Thanks to the volunteers who run FxTwitter. MIT license.
