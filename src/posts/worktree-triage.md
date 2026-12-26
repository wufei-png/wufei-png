---
title: "工作区多了改动，先别急着删"
english: "Before you clean up a Git working tree"
summary: "How I trace unfamiliar edits back to the sessions that made them before deciding what to keep."
date: "2026-12-01"
order: 7
---

![这些改动从哪来？](./images/worktree-triage/cover.png)

隔几天再打开项目，`git status` 里多了几屏改动，之前的 Codex 会话却找不到了。有些改动可能只差最后一步，有些也许早就过时，直接清掉总觉得不踏实。

我把这个场景做成了一个小 Skill：`worktree-triage`。它会盘点暂存、未暂存和未跟踪文件，结合代码、测试、文档和 Git 历史，按用途整理改动，给出去留建议和验证方式。会话找得到的话，也可以拿来补线索。

它默认只读。可以这样用：

用 $worktree-triage 看一下这个工作区。原会话找不到，请判断每组改动的用途，给出去留建议和验证方式。

如果想让它接着处理，加一句“直接完成”。证据充分、能独立验证的改动会分批提交到本地，拿不准的留在原处。要丢弃具体内容，还需要明确授权范围。

安装到 Codex：

```bash
npx skills@latest add wufei-png/skills --skill worktree-triage -g -y --agent codex
```

这个 Skill 处理工作区里的改动，不负责批量删除 Git worktree 目录。它基于开源的 `git-intent-audit` 改编。

[查看 Skills 项目](https://github.com/wufei-png/skills)
