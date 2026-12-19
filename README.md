<h1 align="center">Wu Fei</h1>

<p align="center"><strong>Applied AI engineer building agent workflows and developer tools.</strong></p>

<p align="center">关注让开源工具更容易使用、协作与验证。</p>

<p align="center">
  <strong>Start here:</strong>
  <a href="#selected-work">Selected work</a> ·
  <a href="#merged-upstream-contributions">Merged PRs</a> ·
  <a href="mailto:wufeii.sjtu@gmail.com">Email</a>
</p>

## Selected work

- **[Skills](https://github.com/wufei-png/skills)** — Installable agent skills for decisions, reviews, staged delivery, and local-session recovery. Browse the catalog to choose a workflow.
- **[DocMate](https://github.com/wufei-png/DocMate)** — Ask questions about project documentation, check gaps against code, and prepare isolated documentation repairs. Repair modes are `ask`, `auto`, and `off`.
- **[AgentRepoRouter](https://github.com/wufei-png/AgentRepoRouter)** — Route coding tasks to the right repository across agent hosts while preserving each coding CLI's native conventions. Start with the installer and repository catalog.
- **[AskAny](https://github.com/wufei-png/AskAny)** — A Chinese-optimized RAG service combining retrieval, agent workflows, and an OpenAI-compatible API. *Status: current runtime has documented limits.* See the [runtime contract](https://github.com/wufei-png/AskAny/blob/main/docs/current-runtime.md) before setup.

## More work

- **[Reviewworthy](https://github.com/wufei-png/reviewworthy)** — Evidence-bounded workflows for AI-assisted external contributions. *Status: early open-source foundation.*
- **[Git Evidence](https://github.com/wufei-png/git-evidence)** — Reproducible activity reports with source-linked claims and explicit coverage boundaries. *Status: implementation / contract hardening; live providers experimental.*
- **[ARC-Bench](https://github.com/wufei-png/arc-bench)** — A generator-agnostic requirement-to-application benchmark with end-to-end Playwright checks. *Status: benchmark and reference tasks.*
- **[review-agent-flow](https://github.com/wufei-png/review-agent-flow)** — GitLab human and AI review orchestration with program-owned publication. *Status: pilot not approved (no-go).* See its current implementation and canary boundaries before trying it.

## Merged upstream contributions

**1–19 Dec 2026** · 141 PRs merged across 24 public upstream repositories.

[Selected changes on my portfolio ↗](https://wufei-png.github.io/wufei-png/#recent-merges) · [Contribution Atlas ↗](https://wufei-png.github.io/wufei-png/contributions/) · Public PRs and issues, refreshed every six hours.

- **[Goose](https://github.com/aaif-goose/goose)** — Added **Test connection** so desktop users can try MCP extension settings before saving them. [#14000](https://github.com/aaif-goose/goose/pull/14000)
- **[Agent Client Protocol Java SDK](https://github.com/agentclientprotocol/java-sdk)** — Exposed per-turn token counts in prompt responses and preserved them when a turn is canceled. [#21](https://github.com/agentclientprotocol/java-sdk/pull/21)
- **[Vercel Skills](https://github.com/vercel-labs/skills)** — Added ranked search to the API. Interactive `skills find` now accepts queries like `中文` and `café` and applies project settings on install. [Search API #2916](https://github.com/vercel-labs/skills/pull/2916) · [Unicode #3134](https://github.com/vercel-labs/skills/pull/3134) · [Install settings #3108](https://github.com/vercel-labs/skills/pull/3108)
- **[oh-my-codex](https://github.com/Yeachan-Heo/oh-my-codex)** — Recovered missing task events, preserved concurrent config edits and cleaned up subprocesses after hook timeouts on POSIX. [Recovery #4379](https://github.com/Yeachan-Heo/oh-my-codex/pull/4379) · [Config #4367](https://github.com/Yeachan-Heo/oh-my-codex/pull/4367) · [Hooks #4382](https://github.com/Yeachan-Heo/oh-my-codex/pull/4382)
- **[Slidev](https://github.com/slidevjs/slidev)** — Fixed slide selection in PDF, PNG and PowerPoint exports. Distinct PNG filenames keep click steps from overwriting each other on extraction. [PDF #2938](https://github.com/slidevjs/slidev/pull/2938) · [PNG and PPTX #2960](https://github.com/slidevjs/slidev/pull/2960) · [Click steps #3000](https://github.com/slidevjs/slidev/pull/3000)
- **[NVIDIA NeMo labs-molt](https://github.com/NVIDIA-NeMo/labs-molt)** — Kept repeated padding rows from skewing evaluation loss during distributed fine-tuning. [#315](https://github.com/NVIDIA-NeMo/labs-molt/pull/315)

<details>
<summary>More December merges and earlier work in computer vision and EEG</summary>

- **[Agent of Empires](https://github.com/agent-of-empires/agent-of-empires)** — Prevented duplicate agent turns on retry and kept new prompts safe when clearing the queue. [Prompt retries #6814](https://github.com/agent-of-empires/agent-of-empires/pull/6814) · [Queue clearing #6813](https://github.com/agent-of-empires/agent-of-empires/pull/6813)
- **[Docker Agent](https://github.com/docker/docker-agent)** — Kept superseded partial replies out of the prompt when a streamed session resumes. [#5101](https://github.com/docker/docker-agent/pull/5101)
- **[Inspect AI](https://github.com/UKGovernmentBEIS/inspect_ai)** — Fixed Hugging Face batch generation when an early finish exposed mismatched padding IDs. [#6855](https://github.com/UKGovernmentBEIS/inspect_ai/pull/6855)
- **[Claude AI Music Skills](https://github.com/bitwize-music-studio/claude-ai-music-skills)** — Brought setup, startup, and album resume workflows to Codex, including read-only session inspection when MCP is offline. [#645](https://github.com/bitwize-music-studio/claude-ai-music-skills/pull/645)

### Earlier contributions

- **[YOLO-World](https://github.com/AILab-CVC/YOLO-World)** — Enabled batched non-maximum suppression for deployment inference. [#216](https://github.com/AILab-CVC/YOLO-World/pull/216)
- **[TorchEEG](https://github.com/torcheeg/torcheeg)** — Added configurable EEG plot layouts and FACED dataset support. [Layouts #107](https://github.com/torcheeg/torcheeg/pull/107) · [FACED dataset #108](https://github.com/torcheeg/torcheeg/pull/108)

</details>

## Research background

- **CVPR 2022 · [OakInk: A Large-scale Knowledge Repository for Understanding Hand-Object Interaction](https://arxiv.org/abs/2203.15709)**
- **ICASSP 2024 · [An Attention-Enhanced Retentive Broad Learning System for Subject-Generic Emotion Recognition from EEG Signals](https://doi.org/10.1109/ICASSP48485.2024.10446817)**
- **BIBM 2025 · [Adaptive Spatiotemporal Transformer for EEG-Based Emotion Recognition](https://doi.org/10.1109/BIBM66473.2025.11356339)** — Short paper.
- **PRCV 2025 · [EEG Graph Attention Network for Adaptive Spatiotemporal-Aware Emotion Recognition](https://doi.org/10.1007/978-981-95-5764-6_32)** — Published in 2026.
- **IFAC HMS 2025 · [Graph-Attentive Kolmogorov-Arnold Networks for Interpretable EEG Emotion Recognition](https://doi.org/10.1016/j.ifacol.2025.12.532)** — In *IFAC-PapersOnLine*.

My research background spans computer vision and EEG modeling.

## How I build

- **Define scope:** agree on the problem, the intended change, and how to check it.
- **Inspect context:** read relevant documentation, code, and evidence.
- **Act within authority:** use platform-native tools and keep consequential delivery decisions with people.
- **Check and record:** report outcomes as passed, failed, or unverified, with evidence and remaining limits.

<p align="center">
<picture>
  <source media="(max-width: 800px) and (prefers-color-scheme: dark)" srcset="./assets/evidence-trail-mobile-dark.svg">
  <source media="(max-width: 800px)" srcset="./assets/evidence-trail-mobile-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/evidence-trail-dark.svg">
  <img src="./assets/evidence-trail-light.svg" width="100%" alt="Define scope, inspect context, act within authority, then check and record; outcomes may be passed, failed, or unverified, with remaining limits recorded">
</picture>
</p>

## Contact

For open-source collaboration, developer-tooling conversations, or research: **[wufeii.sjtu@gmail.com](mailto:wufeii.sjtu@gmail.com)**.
