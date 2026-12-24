![x-scout](docs/cover.svg)

An agent skill that reads public posts on X. Use it to find customers, pick posts to reply to, or study an account. No X login or API key needed.

English | [简体中文](README.zh-CN.md)

![Demo: one prompt finds people whose money is on hold, another finds ten posts to reply to today, and a third shows which of Replit's posts do best.](docs/hero.gif)

## Examples

Paste one of these into Claude Code, Codex, Cursor, or any agent that can run commands. There's nothing to install.

### Find customers

```text
Use https://github.com/yulonghe97/x-scout to find people who are unhappy with Shopify and
might become my customers. I make a payments tool.
```

It checked the 56 people Shopify's support account replied to in two weeks, and 16 of them had money on hold. For each person it picks, you get what they said and an opening line to edit:

| What they said, in short | Opening line |
|---|---|
| Payouts were put on hold today. Do Klarna, PayPal, and Stripe do this too? | They all can, for different reasons. I make a payments tool, so I know the rules fairly well. What reason did Shopify give you? |
| Third day of automated replies about a loan. Might go back to the old tool. | If you do switch back, export your orders first. What did they tell you on the first day? |

### Find ten posts to reply to

```text
Use https://github.com/yulonghe97/x-scout to find ten posts I should reply to today.
I'm @handle, and I know a lot about coding agents.
```

It reads recent posts from people you follow and picks the ones where you'd have something to add. Two of the ten it picked from 150 posts by 40 people:

| Post | What you could add |
|---|---|
| [@Dimillian](https://x.com/Dimillian/status/2135648601242317032), 72K followers, 8 replies | Someone asked if you can switch models halfway and carry on, and nobody has answered directly. Explain what has to be saved first. |
| [@pauliusztin_](https://x.com/pauliusztin_/status/2136031628590014852), 3.8K followers, posted an hour ago | The author stops at three review rounds for articles. Say how many your code gets and what the last one still catches. |

### Find posts on the same topic as the one you just published

```text
Use https://github.com/yulonghe97/x-scout on the post I just published: <link>.
Who else is talking about this right now, and which posts should I reply to?
```

We tried it with [a post about building your own tools](https://x.com/zachlloydtweets/status/2135463698177081574). It read 257 posts from 64 accounts and picked six.

### Study an account

```text
Use https://github.com/yulonghe97/x-scout to study @Replit.
Which posts do well, and what can I learn from them?
```

It compares the views of each post with what the account normally gets. Replit posted 133 times in 60 days. Three of its post types:

| Type of post | Posts | Views vs. normal |
|---|---:|---:|
| Rebuilding a paid product | 4 | **18×** |
| Launching a feature | 45 | 1.1× |
| Recaps and live streams | 30 | 0.7× |

## More prompts

Start each of these with `Use https://github.com/yulonghe97/x-scout to`. If you run `npx skills add yulonghe97/x-scout` once, you can use the name instead of the link: `/x-scout` in Claude Code, `$x-scout` in Codex.

| Use it to | Prompt |
|---|---|
| Check creators before you pay them | check @a, @b, and @c before I sponsor a post: their normal views, how much of what they post is ads, any odd numbers, and the most I should pay |
| Sort the replies to a launch | read the replies under `<link>` and tell me who wants to buy, who hit a bug, and who is still waiting for an answer |
| See what a rival's users want | count what people ask for under `<link>` and tell me what to build first |
| Write a launch post | compare how `<link>`, `<link>`, and `<link>` were written, then write my launch post and its first comment. I'm launching `<one sentence>` |
| Find topics | read the last 30 days of @a, @b, and @c, look at the posts that did much better than usual, and give me ten topics. I work on `<one sentence>` |
| Improve your own account | study my account, @handle: what to stop posting, what to post more of, and three drafts in my voice |
| Get a morning brief | give me a brief every morning at 8: five things I should know from what @a, @b, and @c have posted since yesterday |
| Keep an eye on rivals | tell me every Monday what @a and @b shipped and what people complained about |
| Prepare for a call | get me ready for a call with @handle: what they care about this month and three questions to ask |
| Meet new people | go through the accounts @bigname follows and find 20 people with 1,000 to 20,000 followers who post about `<subject>` |

## Limits

- It can't search X by keyword, only read accounts and links. Your agent finds the accounts with a web search first, and those results are often months old.
- It misses some replies. Without a login, it gets about 70% of them under a post with few replies and far fewer under a busy one (201 of 1,107 in one test).
- It can't read private accounts, DMs, likes, bookmarks, Lists, or your own analytics.
- It won't post, follow, or message anyone for you.
- Reading 40 accounts takes about a minute, or longer when the free service it uses is busy.

It tells you if there's anything it couldn't read. Run it again and it picks up where it left off.

## Turn the result into a page

Add "as a page" to your prompt and you get a link that also works on your phone. You can tick off what you've dealt with, and it's still ticked when you come back. Examples: [ten posts](https://artifact.cafe/a/ten-posts-to-answer-rfl0jz), [customers](https://artifact.cafe/a/find-customers-p9jtyl), [an account](https://artifact.cafe/a/study-an-account-b588m4).

<a href="https://artifact.cafe/a/ten-posts-to-answer-rfl0jz"><img src="jobs/ten-posts/preview.png" alt="Screenshot of a page with ten posts to reply to, what you could add to each one, and how many hours are left" width="100%"></a>

Pages are hosted on [Artifact Cafe](https://artifact.cafe), which we make. Say "as a file" to get an HTML file instead.

## Command line

You can also run it without an agent. It's one file with no dependencies, and it needs Node 20 or later.

```sh
npx github:yulonghe97/x-scout @Replit --days 60            # posts from 60 days, compared with normal
npx github:yulonghe97/x-scout @ShopifySupport --answered   # who they replied to, and what those people said
npx github:yulonghe97/x-scout @Replit --following          # accounts they follow, with bios
npx github:yulonghe97/x-scout @one @two @three --new 48    # what they posted in the last 48 hours
npx github:yulonghe97/x-scout <post link> --replies        # the replies, and which ones got no answer
```

Add `--json` for JSON output. `--help` lists the other options.

## How it works

`x.mjs` reads X through [FxTwitter](https://github.com/FxEmbed/FxEmbed). The agent picks a job from [SKILL.md](SKILL.md), and that job's file says what to keep and what to leave out: [customers](jobs/find-customers/JOB.md), [posts to reply to](jobs/ten-posts/JOB.md), [an account](jobs/study-account/JOB.md). The agent sorts the posts into groups, and the script does the counting.

<details>
<summary>Why it gives you a point to make instead of a finished reply</summary>

X has published the code behind its feed. In that code, [the model that scores replies is told whether a reply was pasted](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L63), and there are [labels for machine-generated posts and for replies sent too fast](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/abuse-enforcement-service/service-lib/rules/enforcement_post.yaml#L39). [Posts older than 48 hours are dropped from the feed](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/home-mixer/params/config.rs#L42), so x-scout leaves them out too.

</details>

## Contributing

If there's something you do on X by hand every week, you can [add it as a job](CONTRIBUTING.md) or [open an issue and tell us about it](https://github.com/yulonghe97/x-scout/issues/new?template=idea.yml).

Thanks to the volunteers who run FxTwitter. MIT license.
