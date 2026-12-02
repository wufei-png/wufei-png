<h1 align="center">Wu Fei</h1>

<p align="center"><strong>Applied AI engineer building agent workflows and developer tools.</strong></p>

<p align="center">关注让开源工具更容易使用、协作与验证。</p>

<p align="center">
  <strong>Start here:</strong>
  <a href="#selected-work">Selected work</a> ·
  <a href="#merged-upstream-contributions">Recent upstream PRs</a> ·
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

**1 Oct – 2 Dec 2026** · 14 PRs merged across four open-source repositories. [Try the Skills update example on my portfolio →](https://wufei-png.github.io/wufei-png/#recent-merges)

- **[vercel-labs/skills](https://github.com/vercel-labs/skills)** — Added a ranked search API, exposed where each agent reads an installed skill, and gave users finer control over which skills an update installs or removes.
  <details>
  <summary>Browse the 10 merged PRs by task</summary>
  <p><strong>Find and inspect</strong> · <a href="https://github.com/vercel-labs/skills/pull/2916">Ranked search #2916</a> · <a href="https://github.com/vercel-labs/skills/pull/2911">Install status and agent paths #2911</a> · <a href="https://github.com/vercel-labs/skills/pull/2910">Lock file paths #2910</a></p>
  <p><strong>Install and restore</strong> · <a href="https://github.com/vercel-labs/skills/pull/2891">Glob selection #2891</a> · <a href="https://github.com/vercel-labs/skills/pull/2895">Quiet add and remove #2895</a> · <a href="https://github.com/vercel-labs/skills/pull/2912">Missing commit pins #2912</a> · <a href="https://github.com/vercel-labs/skills/pull/2915">Rate-limit diagnostics #2915</a></p>
  <p><strong>Update a collection</strong> · <a href="https://github.com/vercel-labs/skills/pull/2913">Filter by source #2913</a> · <a href="https://github.com/vercel-labs/skills/pull/2897">Discover additions #2897</a> · <a href="https://github.com/vercel-labs/skills/pull/2896">Prune verified deletions #2896</a></p>
  </details>

- **[Inspect AI](https://github.com/UKGovernmentBEIS/inspect_ai)** — Fixed a Hugging Face batch failure when one response finishes early by using the tokenizer’s padding ID during generation. [#6855](https://github.com/UKGovernmentBEIS/inspect_ai/pull/6855)
- **[Kinetic](https://github.com/tashfeenahmed/kinetic)** — Preserved the import cursor when a GitHub profile lookup fails so a retry can pick up the same page of contributors or stargazers. [#44](https://github.com/tashfeenahmed/kinetic/pull/44)
- **[Claude AI Music Skills](https://github.com/bitwize-music-studio/claude-ai-music-skills)** — Made Bitwize Music Studio’s skills and bundled MCP server discoverable in Codex and updated its PDF dependency. [Plugin manifest #571](https://github.com/bitwize-music-studio/claude-ai-music-skills/pull/571) · [pypdf 6.21.4 #597](https://github.com/bitwize-music-studio/claude-ai-music-skills/pull/597)

### Earlier contributions

- **[YOLO-World](https://github.com/AILab-CVC/YOLO-World)** — Deployment and inference fixes covering operator export, optional text input, batched NMS, and detection counts ([#174](https://github.com/AILab-CVC/YOLO-World/pull/174), [#211](https://github.com/AILab-CVC/YOLO-World/pull/211), [#216](https://github.com/AILab-CVC/YOLO-World/pull/216), [#297](https://github.com/AILab-CVC/YOLO-World/pull/297)).
- **[TorchEEG](https://github.com/torcheeg/torcheeg)** — Tensor-safety and visualization fixes plus FACED dataset support ([#106](https://github.com/torcheeg/torcheeg/pull/106), [#107](https://github.com/torcheeg/torcheeg/pull/107), [#108](https://github.com/torcheeg/torcheeg/pull/108)).
- **[sk2torch](https://github.com/unixpickle/sk2torch)** — Dtype compatibility for support-vector inference ([#2](https://github.com/unixpickle/sk2torch/pull/2)).
- **[gitlab-mcp](https://github.com/zereight/gitlab-mcp)** — GitHub-style toolsets and configurable tool filtering ([#345](https://github.com/zereight/gitlab-mcp/pull/345)).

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
