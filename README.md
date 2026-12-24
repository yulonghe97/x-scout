# X Dashboards

**Paste one line about X. Get a page your team can work from.**

People to answer. Posts to approve. Creators to price. No API key, no login, and nothing is ever posted for you.

![Three pages: a week of posts that a client approves, a launch with nine people who still wait for an answer, and rivals compared by views and then by saves](docs/hero.gif)

[简体中文](README.zh-CN.md)

## Try it now

Copy this to Claude Code, Codex, Cursor, or any agent that can run commands:

```text
Use https://github.com/yulonghe97/x-dashboards to find customers for my product. Ask me what you need.
```

That is the whole setup. Your agent reads this repo, asks up to three questions, and gives you the page. If it asks whether a command may use the network, say yes: it has to download this repo and read X.

## Why a page, and not an answer in the chat

You read an answer once, alone. A page keeps working:

| You | Then |
|---|---|
| send the link to a client | They open it on a phone, with no account, and approve post by post. |
| share the replies with a colleague | "I'll take it" shows who has which one. Nobody answers twice. |
| leave a comment on one word | Your agent reads it, changes the page, and tells you what changed. |
| open the same link tomorrow | New people are in it. The ones you answered are done. |
| have real names on the page | Set a password, or let in only the people you invite. |

The link comes from [Artifact Cafe](https://artifact.cafe), which we make. You don't need it. Say "as a file", and you get one `dashboard.html` that opens in any browser. What you click then stays in your browser.

## Pick your job

<!-- recipes:start -->
### Find customers

You don’t know who your first customers are. They already said it in public, under a rival’s launch.

```text
Use https://github.com/yulonghe97/x-dashboards to find customers for my product under this post: <link to a rival’s launch>. My product: <one sentence>.
```

<a href="https://artifact.cafe/a/find-customers-p9jtyl"><img src="recipes/find-customers/preview.png" alt="Find customers" width="100%"></a>

[Open the live page](https://artifact.cafe/a/find-customers-p9jtyl) · [How it decides](recipes/find-customers/RECIPE.md) · By [@yulonghe97](https://github.com/yulonghe97)

### Answer your launch

Your launch gets hundreds of replies. The one who wants to pay waits between the jokes, and leaves.

```text
Use https://github.com/yulonghe97/x-dashboards to show me who still waits for an answer under my launch: <link to your post>. My product: <one sentence>.
```

<a href="https://artifact.cafe/a/answer-your-launch-9y9xrp"><img src="recipes/answer-launch/preview.png" alt="Answer your launch" width="100%"></a>

[Open the live page](https://artifact.cafe/a/answer-your-launch-9y9xrp) · [How it decides](recipes/answer-launch/RECIPE.md) · By [@yulonghe97](https://github.com/yulonghe97)

### Approve posts

Drafts go back and forth in chat, and in the end nobody can say which version is approved.

```text
Use https://github.com/yulonghe97/x-dashboards to write next week’s posts for @handle from what works there, and make a page where my client approves each one.
```

<a href="https://artifact.cafe/a/approve-posts-vue7sn"><img src="recipes/approve-posts/preview.png" alt="Approve posts" width="100%"></a>

[Open the live page](https://artifact.cafe/a/approve-posts-vue7sn) · [How it decides](recipes/approve-posts/RECIPE.md) · By [@yulonghe97](https://github.com/yulonghe97)

### Hear feedback

Hundreds of replies, and the five that matter are lost between jokes and praise.

```text
Use https://github.com/yulonghe97/x-dashboards to read the replies to this post and tell me what people want: <link to a launch post>.
```

<a href="https://artifact.cafe/a/hear-feedback-q2ucaq"><img src="recipes/hear-feedback/preview.png" alt="Hear feedback" width="100%"></a>

[Open the live page](https://artifact.cafe/a/hear-feedback-q2ucaq) · [How it decides](recipes/hear-feedback/RECIPE.md) · By [@yulonghe97](https://github.com/yulonghe97)

### Study an account

You post every day and can’t tell what works, or why theirs does.

```text
Use https://github.com/yulonghe97/x-dashboards to study @handle: which posts beat a normal one, what they share, and what I should copy.
```

<a href="https://artifact.cafe/a/study-an-account-b588m4"><img src="recipes/study-account/preview.png" alt="Study an account" width="100%"></a>

[Open the live page](https://artifact.cafe/a/study-an-account-b588m4) · [How it decides](recipes/study-account/RECIPE.md) · By [@yulonghe97](https://github.com/yulonghe97)

### Watch rivals

You hear about a rival’s launch from a customer, a week late.

```text
Use https://github.com/yulonghe97/x-dashboards to watch these rivals: @rival1 @rival2 @rival3. Show what they shipped this week and what worked.
```

<a href="https://artifact.cafe/a/watch-rivals-ymzt32"><img src="recipes/watch-rivals/preview.png" alt="Watch rivals" width="100%"></a>

[Open the live page](https://artifact.cafe/a/watch-rivals-ymzt32) · [How it decides](recipes/watch-rivals/RECIPE.md) · By [@yulonghe97](https://github.com/yulonghe97)

### Check creators

Creators charge by followers and show you their best post. You get the normal one.

```text
Use https://github.com/yulonghe97/x-dashboards to check these creators before I pay them: @name1 @name2 @name3. Show the most I should pay for one post.
```

<a href="https://artifact.cafe/a/check-creators-ygufez"><img src="recipes/check-creators/preview.png" alt="Check creators" width="100%"></a>

[Open the live page](https://artifact.cafe/a/check-creators-ygufez) · [How it decides](recipes/check-creators/RECIPE.md) · By [@yulonghe97](https://github.com/yulonghe97)
<!-- recipes:end -->

## Only want the answer?

Paste a handle or a link, and nothing else:

```text
Use https://github.com/yulonghe97/x-dashboards on @Replit
```

The answer comes in the chat. This is a real one, from 24 December 2026:

> **Rebuilding a paid product gets Replit 18× a normal post.**
> 133 posts in 60 days. A normal one gets 7,730 views.

```text
   100×                         1

                                 2
    10× 4                 5       3
          •        •   •        •  •                          •     ••
           •              • •                     •    ••      • •   •
     1× ••••─•──••─••───•─•••──•••••─••••─────•••••─••••••──•••─•───•─ normal
                 •     ••      •              •   •   •  •  ••      ••

   0.1×
        2026-10-26                                          2026-12-23
```

| What the post does | Posts | The middle one |
|---|---:|---:|
| Rebuilds a paid product | 4 | **18×** |
| Says what they believe | 11 | 1.1× |
| Launches a feature | 45 | 1.1× |
| Tells a customer's story | 16 | 1.0× |
| Company news | 22 | 1.0× |
| Recaps and live streams | 30 | 0.7× |

Then come three to five things to copy, each with the posts that prove it. A post link gives you what people want. Several handles give you the accounts side by side.

## More lines to paste

Start each one with `Use https://github.com/yulonghe97/x-dashboards to`:

- `prepare me for a call with @handle: what they care about this month, and three things to ask.`
- `check every claim in this article before I share it: <link>.`
- `save this thread to my notes as Markdown, with its images: <link>.`
- `list the bugs people report under <link>, then open a GitHub issue for each one I pick.`
- `tell me every Monday what @rival1 and @rival2 shipped. Keep the same link.`

## Put it in your own tools

The reader is one file with no dependencies. It works without an agent:

```sh
npx github:yulonghe97/x-dashboards @Replit --days 60
npx github:yulonghe97/x-dashboards https://x.com/claudeai/status/2130738235211129256 --replies --json
```

`--help` lists the rest.

## Good to know

- **Normal is the middle post.** One hit can't hide ten that nobody saw.
- **It says what it did not read.** X shows only a part of the replies without a login, and the free service behind this gets busy. Run the same command again, and it continues where it stopped.
- **It can't search X.** Start from a link or a handle.
- **It writes drafts.** You press the button on X.
- **Pages with real names stay yours.** Your agent asks before it publishes anything.

## Keep it

```sh
npx skills add yulonghe97/x-dashboards
```

Next time, say "who still waits for an answer under my launch?" with no link to this repo.

## Make one that others can paste

Did your agent build a page that you open every week? [Turn it into a recipe](CONTRIBUTING.md). It is one folder, your agent can make it, and your name goes on it. Nobody has built these yet:

- **Collect praise:** the kindest replies to your launches, and one click to ask if you can quote them.
- **Compare launches:** two launches hour by hour, and what the better one did in the first three.
- **Prepare a call:** what the other person said this month, and what to ask.
- **Fix bugs:** each bug that people report under your posts, how many have it, and who to tell when it works.

No time to build? [Tell us what you do by hand today](https://github.com/yulonghe97/x-dashboards/issues/new?template=idea.yml).

## Thanks

X posts come through [FxTwitter](https://github.com/FxEmbed/FxEmbed), a free service by volunteers. Please be kind to it.

MIT
