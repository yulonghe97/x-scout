![x-scout](docs/cover.svg)

给 AI agent 用的 skill，能读 X 上的公开帖子，帮你找客户、找值得回复的帖子、分析账号。不用登录 X，也不用 API key。

[English](README.md) | 简体中文

![演示：用一句话找到资金被冻结的人、今天值得回复的十条帖子，以及 Replit 哪类帖子效果最好。](docs/hero.zh-CN.gif)

## 示例

把提示词复制给 Claude Code、Codex、Cursor，或者其他能执行命令的 agent 就行，不用先安装。

### 找客户

```text
用 https://github.com/yulonghe97/x-scout 帮我找正在抱怨 Shopify、可能成为我客户的人。
我是做收款工具的。
```

它看了 Shopify 客服账号两周里回复过的 56 个人，其中 16 个人的资金被冻结了。选出来的每个人都附上原话和一句开场白，你改一改再发：

| 对方说了什么（大意） | 开场白 |
|---|---|
| 今天回款被冻结了。Klarna、PayPal、Stripe 也会这样吗？ | 都有可能，只是原因不一样。我是做收款工具的，对这些规则比较熟。Shopify 给你的理由是什么？ |
| 贷款出了问题，三天了还是自动回复，在考虑换回以前的工具。 | 要换的话，记得先把订单导出来。他们第一天是怎么跟你说的？ |

### 找十条值得回复的帖子

```text
用 https://github.com/yulonghe97/x-scout 帮我找十条今天值得回复的帖子。
我是 @账号，对 coding agent 比较熟。
```

它会看你关注的人最近发了什么，挑出你能接上话的。这次从 40 个人的 150 条帖子里选了十条，比如：

| 帖子 | 可以说什么 |
|---|---|
| [@Dimillian](https://x.com/Dimillian/status/2135648601242317032)，7.2 万粉丝，8 条回复 | 有人问能不能中途换个模型接着做，还没人正面回答。可以讲讲要先存下哪些东西。 |
| [@pauliusztin_](https://x.com/pauliusztin_/status/2136031628590014852)，3,800 粉丝，一小时前发的 | 作者写文章固定审三轮。可以讲讲你的代码要审几轮，最后一轮还能查出什么。 |

### 刚发完帖，找同话题的帖子

```text
用 https://github.com/yulonghe97/x-scout 看一下我刚发的帖子：<链接>。
最近还有谁在聊这件事？哪些帖子我该去回复？
```

我们拿[一条讲自己做工具的帖子](https://x.com/zachlloydtweets/status/2135463698177081574)试过，读了 64 个账号的 257 条帖子，选出 6 条。

### 分析一个账号

```text
用 https://github.com/yulonghe97/x-scout 分析一下 @Replit：哪类帖子效果好，我能学什么？
```

它会拿每条帖子的浏览量跟这个账号平时的水平比。Replit 60 天里发了 133 条，其中三类是：

| 帖子类型 | 条数 | 浏览量是平时的 |
|---|---:|---:|
| 复刻付费产品 | 4 | **18 倍** |
| 发布新功能 | 45 | 1.1 倍 |
| 回顾和直播 | 30 | 0.7 倍 |

## 更多提示词

用的时候在前面加上 `用 https://github.com/yulonghe97/x-scout`。先运行一次 `npx skills add yulonghe97/x-scout`，以后把链接换成名字就行：Claude Code 里打 `/x-scout`，Codex 里打 `$x-scout`。

| 用途 | 提示词 |
|---|---|
| 投放前查博主 | 查一下 @a、@b、@c：平时浏览量多少，广告占几成，数据有没有异常，一条最多该付多少钱 |
| 整理发布帖的回复 | 看看 `<链接>` 下面的回复：谁想买，谁遇到了 bug，谁的问题还没人回答 |
| 看竞品的用户想要什么 | 统计一下 `<竞品发布帖>` 下面大家在要哪些功能，我该先做哪个 |
| 写发布帖 | 对比 `<链接>`、`<链接>`、`<链接>` 的写法，帮我写发布帖和第一条评论。我要发布的是 `<一句话介绍>` |
| 找选题 | 看看 @a、@b、@c 最近 30 天哪些帖子的数据明显比平时好，照着给我十个选题。我做的是 `<一句话介绍>` |
| 改进自己的账号 | 分析我的账号 @我：哪些内容别再发，哪些可以多发，再照我的语气写三条草稿 |
| 每日简报 | 每天早上 8 点看看 @a、@b、@c 从昨天到现在发了什么，挑五件我该知道的事 |
| 盯竞品 | 每周一告诉我 @a 和 @b 发布了什么，用户在抱怨什么 |
| 通话前做功课 | 我要和 @账号 通话，看看对方这个月在关心什么，帮我准备三个问题 |
| 认识新朋友 | 从 @大号 关注的人里找 20 个，粉丝 1,000 到 20,000，常聊 `<话题>` |

## 限制

- 不能按关键词搜索 X，只能读账号和链接。要读哪些账号，得靠 agent 先上网搜，网上搜到的常常是几个月前的帖子。
- 因为不登录，回复读不全。回复少的帖子大约能读到七成，热门帖子少得多，有一次 1,107 条里只读到 201 条。
- 私密账号、私信、点赞、收藏、列表和你自己的后台数据都读不到。
- 只能读，不会替你发帖、关注或发私信。
- 读 40 个账号大约要一分钟。数据来自一个免费的公共服务，用的人多就会慢。

没读到的它会告诉你，再运行一次就会接着读。

## 把结果做成网页

在提示词最后加一句“做成网页”，会得到一个链接，手机上也能打开。处理完的可以打勾，下次打开还在。示例：[十条帖子](https://artifact.cafe/a/ten-posts-to-answer-rfl0jz)、[找客户](https://artifact.cafe/a/find-customers-p9jtyl)、[分析账号](https://artifact.cafe/a/study-an-account-b588m4)。

<a href="https://artifact.cafe/a/ten-posts-to-answer-rfl0jz"><img src="jobs/ten-posts/preview.png" alt="网页截图：十条值得回复的帖子，每条写着可以说什么、还剩几个小时" width="100%"></a>

网页放在我们自己做的 [Artifact Cafe](https://artifact.cafe) 上。不想用的话，说“做成文件”，会生成一个 HTML 文件。

## 命令行

不用 agent 也可以直接运行。只有一个文件，没有依赖，需要 Node 20 或以上版本。

```sh
npx github:yulonghe97/x-scout @Replit --days 60            # 60 天内的帖子，每条跟平时比
npx github:yulonghe97/x-scout @ShopifySupport --answered   # 客服回复了谁，对方说了什么
npx github:yulonghe97/x-scout @Replit --following          # 它关注的账号，带简介
npx github:yulonghe97/x-scout @one @two @three --new 48    # 这几个人 48 小时内发的帖子
npx github:yulonghe97/x-scout <帖子链接> --replies          # 帖子下的回复，以及哪些还没人回答
```

加 `--json` 会输出 JSON，其他选项看 `--help`。

## 工作原理

`x.mjs` 通过 [FxTwitter](https://github.com/FxEmbed/FxEmbed) 读取 X。agent 从 [SKILL.md](SKILL.md) 里选任务，筛选标准写在各个任务的文件里：[找客户](jobs/find-customers/JOB.md)、[找帖子](jobs/ten-posts/JOB.md)、[分析账号](jobs/study-account/JOB.md)。帖子由 agent 分类，数字由脚本统计。

<details>
<summary>为什么只给要点，不直接写好回复</summary>

X 公开了信息流的代码。从代码看，[打分模型会知道一条回复是不是粘贴的](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/grox/core/lm/thread.py#L63)，[机器生成的帖子和发得太快的回复会被打上标签](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/abuse-enforcement-service/service-lib/rules/enforcement_post.yaml#L39)。[超过 48 小时的帖子不再进信息流](https://github.com/xai-org/x-algorithm/blob/303c941ad2758d42e51c1224782d25782e9dcdb6/home-mixer/params/config.rs#L42)，所以更早的帖子不会出现在结果里。

</details>

## 参与贡献

如果你每周都要在 X 上手动做某件事，可以[把它写成一个任务](CONTRIBUTING.md)提交过来，或者[开个 issue 告诉我们](https://github.com/yulonghe97/x-scout/issues/new?template=idea.yml)。

感谢维护 FxTwitter 的志愿者。MIT 许可证。
