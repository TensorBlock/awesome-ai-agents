[![TensorBlock](assets/readme/tensorblock.svg)](https://www.tensorblock.co/)

# Awesome AI Agents ![Awesome](https://cdn.jsdelivr.net/gh/sindresorhus/awesome@d7305f38d29fed78fa85652e3a63e154dd8e8829/media/badge.svg)

<!-- coverage:start -->
**2,438 GitHub projects** across **32 categories**
<!-- coverage:end -->

Find AI agents for coding, research and automation, or explore the frameworks and tools to build your own.

**[Browse by category](#browse-by-category)** · **[Submit a project](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=add-agent.yml)** · [Suggest a correction](#improve-a-listing)

<table>
<tr>
<th align="left" width="425">Find an agent</th>
<th align="left" width="425">Build an agent</th>
</tr>
<tr>
<td valign="top">

- [Write and edit code](docs/coding--software-development.md)
- [Review code and run tests](docs/code-review--testing.md)
- [Research a topic](docs/research--deep-research.md)
- [Automate browser tasks](docs/browser--web-agents.md)

</td>
<td valign="top">

- [Choose a framework or SDK](docs/frameworks--sdks.md)
- [Connect tools and integrations](docs/tools--integrations.md)
- [Coordinate multiple agents](docs/multi-agent-orchestration.md)
- [Evaluate agent performance](docs/evaluation--benchmarks.md)

</td>
</tr>
</table>

## Browse by category

Each project appears in one primary category. Standalone MCP servers have a [separate directory](https://github.com/TensorBlock/awesome-mcp-servers).

<!-- categories:start -->
<details>
<summary><strong>Agent applications</strong> · 779 projects</summary>

| Category | Projects |
| --- | ---: |
| [Coding & Software Development](docs/coding--software-development.md) | 64 |
| [Code Review & Testing Agents](docs/code-review--testing.md) | 15 |
| [DevOps & SRE](docs/devops--sre.md) | 47 |
| [Security Agents](docs/security-agents.md) | 10 |
| [Browser & Web Agents](docs/browser--web-agents.md) | 32 |
| [Desktop & Mobile Agents](docs/desktop--mobile-agents.md) | 33 |
| [Research & Deep Research](docs/research--deep-research.md) | 45 |
| [Data Analysis & Analytics](docs/data-analysis--analytics.md) | 29 |
| [Science & ML Research](docs/science--ml-research.md) | 44 |
| [Finance & Trading](docs/finance--trading.md) | 64 |
| [Content & Media](docs/content--media.md) | 12 |
| [Marketing & Sales](docs/marketing--sales.md) | 32 |
| [Customer Support](docs/customer-support.md) | 45 |
| [Personal Assistants](docs/personal-assistants.md) | 24 |
| [Workflow Automation](docs/workflow-automation.md) | 9 |
| [Voice & Realtime Agents](docs/voice--realtime.md) | 45 |
| [Games & Simulation](docs/games--simulation.md) | 26 |
| [Robotics & Embodied Agents](docs/robotics--embodied.md) | 26 |
| [Healthcare & Life Sciences](docs/healthcare--life-sciences.md) | 80 |
| [Education & Learning](docs/education--learning.md) | 21 |
| [Legal & Compliance](docs/legal--compliance.md) | 33 |
| [General-Purpose Agents](docs/general-purpose-agents.md) | 43 |

</details>

<details>
<summary><strong>Frameworks and platforms</strong> · 690 projects</summary>

| Category | Projects |
| --- | ---: |
| [Frameworks & SDKs](docs/frameworks--sdks.md) | 293 |
| [Multi-Agent Orchestration](docs/multi-agent-orchestration.md) | 87 |
| [Platforms & Builders](docs/platforms--builders.md) | 310 |

</details>

<details>
<summary><strong>Agent infrastructure</strong> · 969 projects</summary>

| Category | Projects |
| --- | ---: |
| [Memory & Context](docs/memory--context.md) | 176 |
| [Sandboxes & Execution](docs/sandboxes--execution.md) | 101 |
| [Agent Tools & Integrations](docs/tools--integrations.md) | 185 |
| [Evaluation & Benchmarks](docs/evaluation--benchmarks.md) | 259 |
| [Observability](docs/observability.md) | 84 |
| [Guardrails & Safety](docs/guardrails--safety.md) | 124 |
| [Protocols & Interoperability](docs/protocols--interoperability.md) | 40 |

</details>
<!-- categories:end -->

## Submit a project

[Open the Add Agent form](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=add-agent.yml) with a GitHub repository, a short description and an official usage link. Self-submissions are welcome. **No pull request required.**

The bot checks for duplicates and opens a PR ready for review. The directory review agent can merge eligible projects after CI passes, ask for changes or close invalid submissions. Once accepted, the bot links to your listing in the original issue.

Prefer a PR? Edit one category file under `docs/`. The bot prepares the ID and generated files, with a patch for fork PRs. See [contribution guidelines](CONTRIBUTING.md).

### Improve a listing

Anyone can suggest a correction with the project's GitHub URL. No ownership claim is required.

- [Report a problem](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=report-broken-entry.yml) with a link, description, category or duplicate.
- [Improve metadata](https://github.com/TensorBlock/awesome-ai-agents/issues/new?template=improve-metadata.yml) with documented setup steps, supported hosts or license details.

## How projects are listed

A listing is not a runtime test, security certification or endorsement. Check the project's documentation and license before using it.

The [collection report](docs/collection-report.md) and [source review](docs/research/verification-report.md) are dated snapshots, not live counts. The December 2026 review covered 241 of 3,345 candidates. Help [resolve outstanding questions](docs/community-cleanup-queue.md).

<details>
<summary>Work with the catalog locally</summary>

Category Markdown is the source for names, descriptions, URLs and categories. The [identity map](data/id-map.json) preserves stable IDs across renames. [Optional metadata](docs/index-alpha/contribution-guide.md) records supporting evidence.

With Node.js 22 or later:

```sh
npm ci
npm run check
```

This validates the directory, rebuilds README counts, `data/catalog.json` and `data/profiles/`, and runs the tests. Do not edit generated files by hand. This repository does not provide a hosted Agent API.

</details>

## From TensorBlock

[![LagrangeCloud: Run your agent via API or on a schedule](assets/readme/lagrange.svg)](https://lgr.tensorblock.co/)

[Setup guide](https://github.com/TensorBlock/lagrange-plugins) · [Awesome MCP Servers](https://github.com/TensorBlock/awesome-mcp-servers) · [TensorBlock](https://www.tensorblock.co/)

[Discord](https://discord.gg/yefvtqDd2w) · [X](https://twitter.com/tensorblock_aoi) · [Hugging Face](https://huggingface.co/tensorblock) · [Telegram](https://t.me/TensorBlock)
