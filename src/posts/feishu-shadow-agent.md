---
title: "有人在飞书 @ 我，AI 先把回复准备好"
english: "A quiet assistant for Feishu"
summary: "When someone mentions me in a group chat, a local agent can gather context and draft a reply while I’m away."
date: "2026-12-01"
order: 8
---

![夜间办公室里，一个人的影子正在整理消息](./images/feishu-shadow-agent/cover.png)

假如我正在开会，群里来了这么一条 @。

> 今天的测试包在哪儿？周五能上线吗？

包的链接多半就在前面的构建通知里。等我得空回去翻，说不定群里又多了一堆消息。周五能不能上，还得等回归结果。我在群里回一句「能」，同事可能就照这个时间往下排了。这句我想自己回。

我做 Feishu Shadow Agent 时，想的就是这点小事。发给我的消息，能不能先让电脑帮我看一眼？找得到包就把链接找出来，差什么也一并告诉我。等我能回飞书了，手边已经有东西可以接着答。

## 有人 @ 我，助手就开始查

我用自己的飞书账号给 `lark-cli` 授权，再挑几个想跟进的群。影子助手在电脑上跑着，下一轮读到有人直接 @ 我，就开始处理。飞书窗口关着也行。别人发给我的私聊，它也能先看。

群里有时候两个人都在问包，一个问昨天的，一个问今天的。要是同事引用刚才那条 @，补一句「我是说 Android 的」，助手就能顺着引用找到原来的任务。一条新 @ 找不到相关任务，就单开一个。引用和话题都对不清楚的时候，才请 AI 判断该接着办哪件事。 [消息处理流程](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/architecture/runtime-flows.md)

查材料、拟回复，可以用 Hermes、Codex 或 Claude Code。助手要是读得到那条构建通知，草稿里就能带上原链接。看到它附的链接，我可以顺手点开确认一下，心里也踏实。

![影子助手收到群内 @ 或私聊后，把消息归入任务，由 AI 判断回复、转交本人或继续关注](./images/feishu-shadow-agent/shadow-workflow.png)

## 草稿写好了，谁来发

同事只问包在哪儿，有现成的链接就好办。AI 觉得能答，助手还要检查该回哪条消息、群里允不允许自动发。都过了才会发出去。群里可以让机器人发，私聊用的是我的飞书账号。

刚用的时候，我更愿意先关掉群的自动回复。助手照样处理 @，有了能用的草稿就留给我看。

遇到「周五能上线吗」，我可以在本地控制台看它查到了什么，改两句再发。也可以直接引用原消息回一句「包在刚才的通知里，周五还得等回归」。助手读到我这条回复，能对上正在跟进的任务，就会把这件事交给我。排着等审批或发送的回复也就停了。 [审批与接手](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/architecture/runtime-flows.md)

发消息超时的时候，群里也许已经有了那条回复。助手拿不准发没发成，就把这条留给我查。我会先去群里看一眼。多发一遍，还得出来说一句发重了。 [发送与核对](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/architecture/runtime-flows.md#L115)

后来我也想让同事直接找机器人。就拿测试包来说，同事可以 @ 它，请它列出这次要回归的几项。它用自己的机器人账号在群里回。

![三种运行方式的消息路径。影子助手由项目接入，Hermes Gateway 由 Hermes 接入并回复，Codex 直连由项目接入并交给 Codex 处理](./images/feishu-shadow-agent/runtime-modes.png)

## 第一次试，我推荐 Hermes Gateway

这条路比较省事。Hermes 自己连飞书，记着聊到哪儿，也自己发回复。项目这边帮忙启动它。我会给 Hermes 单建一个 `coworker` profile，把模型和飞书应用配上。第一次用个独立的测试群，@ 它问一句「把上面这两件事整理成待办」。回复会真的发到群里。 [Hermes Gateway 运行指南](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/operations/hermes-coworker.md)

我反复改过这位 AI 同事的提示词。比如我在私聊里丢给它一段工作对话，说「帮我看看」，飞书有时只给它那段正文。到底是哪群人在说哪个项目，还得查。我在提示词里把这一步写具体了。先顺着原话找上下文，该查代码时去对应的仓库。要是找不着，就告诉我查到了哪儿。

- 日常怎么回话，我写在 `SOUL` 里。飞书上先说结论，细节太长就放进文档里，给个能点开的链接。 [docs/examples/hermes/SOUL.example.md](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/examples/hermes/SOUL.example.md)
- 飞书上的具体做法放在配置文件的 `platform_hints.feishu.append`。收到引用或转发时该去哪儿找原话、用什么身份查资料，都可以从这里看。 [docs/examples/hermes/coworker.example.yaml](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/examples/hermes/coworker.example.yaml)

## 想在终端接着做，可以用 Codex 直连

如果回归清单做到一半，我想自己进终端核对一段代码，就可以用 Codex 直连。飞书的消息由项目收发，聊到哪儿由 Codex App Server 记着。我可以在一个指定的群里用它，也可以私聊。群里每个话题有自己的会话。

比如 Codex 正在整理清单，同事引用原请求补一句「包刚换了，用新版」。如果这句话说的是手头那件事，这一轮也还接得进来，Codex 就能带着这条补充往下做。

我可以先暂停这个会话，等它准备好，再到原工作目录用 `codex --no-daemon resume <UUID>` 接着做。做完退出，从项目里把会话交回飞书。下一轮，它还能用上我在终端补的那句。 [Codex 直连指南](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/operations/codex-native-coworker.md)

## 想试别人 @ 你的那种

照指南配一个测试群，先关掉自动回复，给 AI 用只读工具，再启动 `daemon --dry-run`。让同事 @ 你一次，问个你本来就知道怎么答的问题。你可以在本地控制台看看它找的是哪条消息、准备怎么回。项目的回复会留在预览里，AI 能用的工具还是按你给的权限来。 [影子助手首次预演](https://github.com/wufei-png/feishu-shadow-agent/blob/0f8ee250ba6f40e62a2e98d72550b4b503a4e7d0/docs/getting-started.md)

如果你试了，我挺想听听哪类消息你愿意交给它。也欢迎说说哪一次你看了草稿，还是想自己回。 [Feishu Shadow Agent](https://github.com/wufei-png/feishu-shadow-agent) · [去项目仓库聊聊](https://github.com/wufei-png/feishu-shadow-agent/issues)
