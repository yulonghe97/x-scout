# x-scout

一个给 AI agent 用的 skill：读 X 上的公开帖子，帮你找客户、挑该回的帖子、拆解账号。不用 API key，也不用登录。

[English](README.md) | 简体中文

![粘贴一句话，得到钱被扣住的人、今天该回的十条帖子，以及一个账号里真正有效的内容。](docs/hero.zh-CN.gif)

## 示例

挑一句粘贴给 Claude Code、Codex、Cursor，或者任何能运行命令的 agent。不用安装。

### 找客户

```text
用 https://github.com/yulonghe97/x-scout 帮我找对 Shopify 不满、可能成为我客户的人。
我做收款工具。
```

Shopify 的客服账号两周里回复了 56 个人，其中 16 个人的钱被扣住了。每个人都附上原话和一句可以改的开场白：

| 他们说 | 开场白 |
|---|---|
| 今天回款被扣住了。Klarna、PayPal、Stripe 也这样吗？ | 哪家都可能扣款，只是理由不同。我做收款工具，这些规则比较熟。他们给你的理由是什么？ |
| 贷款出了问题，第三天了还是自动回复。在考虑换回以前的工具。 | 钱卡住三天，确实难熬。真要换回去，先把订单导出来。第一天他们是怎么答应你的？ |

### 挑出今天该回的十条帖子

```text
用 https://github.com/yulonghe97/x-scout 帮我挑十条今天该回的帖子。
我是 @账号，比较懂 coding agent。
```

它读你关注的人，只留下你有话可说的帖子。这次是 40 个人的 150 条，最后留下十条：

| 帖子 | 可以补充什么 |
|---|---|
| [@Dimillian](https://x.com/Dimillian/status/2135648601242317032)，7.2 万粉，8 条回复 | 有人问能不能中途换模型，没人回答。说说硬盘上要留下什么，才接得上。 |
| [@pauliusztin_](https://x.com/pauliusztin_/status/2136031628590014852)，3,800 粉，发出一小时 | 帖子说文章审三遍就够了。说说你的代码要审几遍，最后一遍还能查出什么。 |

### 刚发完帖，找相关的帖子

```text
用 https://github.com/yulonghe97/x-scout 看我刚发的帖子：<链接>。
找出最近在聊同一件事、我该去回的帖子。
```

拿[一条讲"自己做工具"的帖子](https://x.com/zachlloydtweets/status/2135463698177081574)试过：读了 64 个账号的 257 条帖子，留下六条。

### 拆解一个账号

```text
用 https://github.com/yulonghe97/x-scout 拆解 @Replit。什么内容有效，我该学什么？
```

每条帖子都和这个账号自己平时的一条比。Replit 60 天、133 条帖子：

| 这条帖子在做什么 | 条数 | 浏览量是平时的 |
|---|---:|---:|
| 重做一个付费产品 | 4 | **18 倍** |
| 发布功能 | 45 | 1.1 倍 |
| 回顾和直播 | 30 | 0.7 倍 |

## 更多用法

每句前面加上 `用 https://github.com/yulonghe97/x-scout`。或者先运行一次 `npx skills add yulonghe97/x-scout`，以后就不用带链接。

| 想做的事 | 对 agent 说 |
|---|---|
| 付钱前查博主 | 查一下 @a、@b、@c：平时一条多少浏览，广告占多少，哪些数字不对劲，一条最多该付多少钱 |
| 整理发布帖的回复 | 读 `<链接>` 下面的回复，告诉我谁想买，谁遇到了 bug，谁还在等回答 |
| 听竞品的用户要什么 | 数一数 `<竞品发布帖>` 下面大家在要什么，告诉我该先做哪个 |
| 写发布帖 | 对比 `<链接>`、`<链接>`、`<链接>`，再写我的发布帖和第一条评论。我要发布的是 `<一句话>` |
| 找选题 | 读 @a、@b、@c 最近 30 天的帖子，给我十个明显超过他们平时表现的选题。我做的是 `<一句话>` |
| 改进自己的账号 | 看看我的账号 @我：该停什么，该多做什么，再用我的口吻写三条草稿 |
| 每天早上的简报 | 每天早上 8 点读 @a、@b、@c 从昨天到现在发了什么，告诉我五件该知道的事 |
| 盯竞品 | 每周一告诉我 @a 和 @b 发布了什么，用户在抱怨什么 |
| 准备一次通话 | 我要和 @账号 通话：这个月 TA 在关心什么，我可以问哪三个问题 |
| 找值得认识的人 | 翻一遍 @大号 关注的人，找 20 个粉丝在 1,000 到 20,000 之间、常聊 `<话题>` 的人 |

## 做不到什么

- **不能按关键词搜。** 它只读账号和链接。要先由 agent 上网搜出名字，而网上搜到的多半是旧帖。
- **读不全回复。** 不登录时，小帖子下面能看到七成左右的回复，大帖子少得多：有一次 1,107 条里只读到 201 条。
- **只有公开内容。** 私密账号、私信、点赞、收藏、列表，还有你自己的后台数据，都读不到。
- **只读。** 它不发帖、不关注、不发私信，这些你自己来。
- **不是秒出。** 读 40 个账号要一分钟左右。数据来自一个免费服务，忙的时候会慢。

没读到的部分它会说明，再运行一次会接着读。

## 把结果留成一个页面

加一句"做成页面"，就能得到一个链接，手机上也能打开，勾掉了什么它都记得。看例子：[十条帖子](https://artifact.cafe/a/ten-posts-to-answer-rfl0jz)、[找客户](https://artifact.cafe/a/find-customers-p9jtyl)、[拆账号](https://artifact.cafe/a/study-an-account-b588m4)。

<a href="https://artifact.cafe/a/ten-posts-to-answer-rfl0jz"><img src="jobs/ten-posts/preview.png" alt="一个页面，列出十条该回的帖子、每条可以补充什么，以及还剩几个小时" width="100%"></a>

页面放在我们做的 [Artifact Cafe](https://artifact.cafe) 上。不想用也行，说"做成文件"，会得到一个 HTML 文件。

## 命令行

没有 agent 也能单独用。只有一个文件，没有依赖，需要 Node 20 以上。

```sh
npx github:yulonghe97/x-scout @Replit --days 60            # 每条帖子和平时比
npx github:yulonghe97/x-scout @ShopifySupport --answered   # 它在回复谁，对方说了什么
npx github:yulonghe97/x-scout @Replit --following          # 它关注了谁，附简介
npx github:yulonghe97/x-scout @one @two @three --new 48    # 他们两天里发了什么
npx github:yulonghe97/x-scout <帖子链接> --replies          # 有哪些回复，谁还没得到回答
```

加 `--json` 输出数据，`--help` 看其余选项。

## 工作原理

`x.mjs` 通过 [FxTwitter](https://github.com/FxEmbed/FxEmbed) 读 X。[SKILL.md](SKILL.md) 告诉 agent 该用哪个场景，每个场景都写明了什么该留、什么该丢：[找客户](jobs/find-customers/JOB.md)、[该回的帖子](jobs/ten-posts/JOB.md)、[拆账号](jobs/study-account/JOB.md)。分类由 agent 做，计数由脚本做，所以数字不是模型编的。

<details>
<summary>为什么只给观点，不直接写好回复</summary>

X 公开了信息流的代码。它会[告诉回复打分器这条回复是不是粘贴的](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L63)，也会[给机器生成的帖子和回得太快的回复打标签](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/abuse-enforcement-service/service-lib/rules/enforcement_post.yaml#L39)。另外，[超过 48 小时的帖子不再进信息流](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/home-mixer/params/config.rs#L42)，所以旧帖不会出现在名单里。

</details>

<details>
<summary>已经有人手动或花钱在做这些事</summary>

- 找客户：[13.8 万浏览](https://x.com/chrispisarski/status/2085846429956763655)、[13.4 万浏览](https://x.com/jasonzhou1993/status/2104526470760792424)
- 回帖：[11 万浏览](https://x.com/KinGao476942/status/2112198262661017812)、[3.2 万浏览](https://x.com/itsmarcosruiz/status/2047298062541005149)
- 拆账号：[拆了 60 多个](https://x.com/HanZhang415188/status/2109608094972211302)

</details>

## 参与贡献

你每周都在 X 上手动做某件事吗？[把它加成一个场景](CONTRIBUTING.md)，或者[告诉我们](https://github.com/yulonghe97/x-scout/issues/new?template=idea.yml)。

感谢维护 FxTwitter 的志愿者。MIT 许可证。
