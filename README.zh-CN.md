# X Dashboards

**贴一句话，拿到一个团队能直接干活的页面。**

该回谁、哪条能发、这个 KOL 值多少钱。不用 API key，不用登录 X，也绝不会替你发任何东西。

![三个页面：客户逐条审批的一周帖子、发布后还在等回答的九个人、按浏览和收藏对比的几个竞品](docs/hero.gif)

[English](README.md)

## 现在就试

把这句话贴给 Claude Code、Codex、Cursor，或任何能跑命令的 agent：

```text
用 https://github.com/yulonghe97/x-dashboards 帮我的产品找客户。缺什么就问我。
```

就这一步。agent 会自己读这个 repo，最多问你三个问题，然后把页面给你。如果它问命令能不能联网，点同意：它要下载这个 repo，还要读 X。

## 为什么要页面，聊天里回答不就行了

聊天里的回答，你一个人看，看一次就沉了。页面会接着干活：

| 你 | 然后 |
|---|---|
| 把链接发给客户 | 客户用手机打开，不用注册，逐条点通过 |
| 和同事一起回评论 | 点一下“我来”，谁在回谁一清二楚，不会撞车 |
| 在某个词上留一条评论 | agent 会读到，改好页面，再告诉你改了什么 |
| 明天打开同一个链接 | 新的人已经加进来，回过的人已经归档 |
| 页面上有真人名字 | 设个密码，或者只让你邀请的人看 |

链接来自我们自己做的 [Artifact Cafe](https://artifact.cafe)。不用它也行：跟 agent 说“给我一个文件”，就会拿到一个 `dashboard.html`，任何浏览器都能打开，只是点过的记录只留在你自己的浏览器里。

## 你想做哪件事

<!-- recipes:start -->
### 抢客户

不知道第一批客户在哪。其实他们已经在竞品的发布帖下面说出来了。

```text
用 https://github.com/yulonghe97/x-dashboards 在这条帖子下帮我找客户：<竞品发布帖链接>。我的产品：<一句话介绍>。
```

<a href="https://artifact.cafe/a/find-customers-p9jtyl"><img src="recipes/find-customers/preview.png" alt="抢客户" width="100%"></a>

[在线看](https://artifact.cafe/a/find-customers-p9jtyl) · [做法](recipes/find-customers/RECIPE.md) · 作者 [@yulonghe97](https://github.com/yulonghe97)

### 接住发布

发布帖下面几百条回复。想付钱的那个人夹在玩笑中间，没等到回答就走了。

```text
用 https://github.com/yulonghe97/x-dashboards 看看我的发布帖下面还有谁在等回答：<你的帖子链接>。我的产品：<一句话介绍>。
```

<a href="https://artifact.cafe/a/answer-your-launch-9y9xrp"><img src="recipes/answer-launch/preview.png" alt="接住发布" width="100%"></a>

[在线看](https://artifact.cafe/a/answer-your-launch-9y9xrp) · [做法](recipes/answer-launch/RECIPE.md) · 作者 [@yulonghe97](https://github.com/yulonghe97)

### 审稿

稿子在聊天里来回改，最后没人说得清哪一版才是定稿。

```text
用 https://github.com/yulonghe97/x-dashboards 按 @账号 里真正有效的内容写下周的帖子，再做一个页面，让客户逐条通过。
```

<a href="https://artifact.cafe/a/approve-posts-vue7sn"><img src="recipes/approve-posts/preview.png" alt="审稿" width="100%"></a>

[在线看](https://artifact.cafe/a/approve-posts-vue7sn) · [做法](recipes/approve-posts/RECIPE.md) · 作者 [@yulonghe97](https://github.com/yulonghe97)

### 听反馈

几百条回复，真正有用的五条淹没在玩笑和夸奖里。

```text
用 https://github.com/yulonghe97/x-dashboards 读这条帖子的回复，告诉我大家想要什么：<发布帖链接>。
```

<a href="https://artifact.cafe/a/hear-feedback-q2ucaq"><img src="recipes/hear-feedback/preview.png" alt="听反馈" width="100%"></a>

[在线看](https://artifact.cafe/a/hear-feedback-q2ucaq) · [做法](recipes/hear-feedback/RECIPE.md) · 作者 [@yulonghe97](https://github.com/yulonghe97)

### 拆账号

天天发帖，却说不清什么有效，也说不清别人为什么行。

```text
用 https://github.com/yulonghe97/x-dashboards 拆解 @账号：哪些帖子远超平时，有什么共同点，我该照做什么。
```

<a href="https://artifact.cafe/a/study-an-account-b588m4"><img src="recipes/study-account/preview.png" alt="拆账号" width="100%"></a>

[在线看](https://artifact.cafe/a/study-an-account-b588m4) · [做法](recipes/study-account/RECIPE.md) · 作者 [@yulonghe97](https://github.com/yulonghe97)

### 盯竞品

竞品发布了新东西，你一周后才从客户嘴里听说。

```text
用 https://github.com/yulonghe97/x-dashboards 盯住这几个竞品：@rival1 @rival2 @rival3。告诉我这周发了什么、什么有效。
```

<a href="https://artifact.cafe/a/watch-rivals-ymzt32"><img src="recipes/watch-rivals/preview.png" alt="盯竞品" width="100%"></a>

[在线看](https://artifact.cafe/a/watch-rivals-ymzt32) · [做法](recipes/watch-rivals/RECIPE.md) · 作者 [@yulonghe97](https://github.com/yulonghe97)

### KOL 验货

KOL 按粉丝数报价，给你看的是最好的一条，你买到的是普通的一条。

```text
用 https://github.com/yulonghe97/x-dashboards 付钱之前先帮我查这几个 KOL：@name1 @name2 @name3。算出一条帖子最多值多少钱。
```

<a href="https://artifact.cafe/a/check-creators-ygufez"><img src="recipes/check-creators/preview.png" alt="KOL 验货" width="100%"></a>

[在线看](https://artifact.cafe/a/check-creators-ygufez) · [做法](recipes/check-creators/RECIPE.md) · 作者 [@yulonghe97](https://github.com/yulonghe97)
<!-- recipes:end -->

## 只想要答案？

只贴一个账号或一条链接就行：

```text
用 https://github.com/yulonghe97/x-dashboards 看看 @Replit
```

答案直接写在聊天里。下面是 2026 年 12 月 24 日的真实结果：

> **Replit 只要“自己重做一个收费产品”，浏览就是平时的 18 倍。**
> 60 天发了 133 条，普通一条 7,730 次浏览。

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

| 这条帖子在做什么 | 条数 | 中间那条 |
|---|---:|---:|
| 重做一个收费产品 | 4 | **18×** |
| 讲自己相信什么 | 11 | 1.1× |
| 发布功能 | 45 | 1.1× |
| 讲客户的故事 | 16 | 1.0× |
| 公司新闻 | 22 | 1.0× |
| 周报和直播 | 30 | 0.7× |

后面还有三到五个可以照做的动作，每个都附上能证明它的帖子。贴一条帖子的链接，得到的是大家想要什么；贴几个账号，得到的是并排对比。

## 还可以这样贴

每句前面都加上 `用 https://github.com/yulonghe97/x-dashboards`：

- `帮我准备和 @账号 的会：他们这个月在关心什么，我可以问哪三个问题。`
- `转发之前，逐条核实这篇文章里的说法：<链接>。`
- `把这个 thread 连图一起存进我的笔记，用 Markdown：<链接>。`
- `列出大家在 <链接> 下面报的 bug，我挑好之后逐个开 GitHub issue。`
- `每周一告诉我 @竞品1 和 @竞品2 发布了什么，一直用同一个链接。`

## 接进你自己的工具

读 X 的部分只有一个文件，没有依赖，不用 agent 也能跑：

```sh
npx github:yulonghe97/x-dashboards @Replit --days 60
npx github:yulonghe97/x-dashboards https://x.com/claudeai/status/2130738235211129256 --replies --json
```

其余参数看 `--help`。

## 先说清楚

- **“平时”指排在中间的那条。** 一条爆款盖不住十条没人看的。
- **没读到的会直说。** 不登录的话，X 只给看一部分回复；背后的免费服务忙起来也会中断。同一条命令再跑一次，就会接着上次读。
- **不能搜 X。** 从一条链接或一个账号开始。
- **只写草稿。** 发不发，你自己在 X 上点。
- **有真人名字的页面归你管。** 发布任何东西之前，agent 都会先问你。

## 装下来，以后直接说

```sh
npx skills add yulonghe97/x-dashboards
```

下次说一句“我的发布帖下面还有谁在等回答”就够了，不用再贴这个 repo。

## 做一个别人也能直接贴的

agent 帮你做的页面，你每周都会打开？[把它变成 recipe](CONTRIBUTING.md)。只要一个文件夹，agent 就能做，署你的名字。这几个还没人做：

- **收集好评：** 发布帖下面最真心的几条夸奖，点一下就能问对方能不能引用。
- **对比两次发布：** 逐小时比，看更好的那次在头三个小时做了什么。
- **准备一场会：** 对方这个月说了什么，你该问什么。
- **修 bug：** 大家在帖子下面报的每个 bug、几个人遇到、修好后该告诉谁。

没空做？[告诉我们你现在手动在做什么](https://github.com/yulonghe97/x-dashboards/issues/new?template=idea.yml)。

## 感谢

X 的内容来自志愿者维护的免费服务 [FxTwitter](https://github.com/FxEmbed/FxEmbed)，请温柔一点用。

MIT
