# Agent Skills minimum-format findings

The eight automated flags were inspected against their pinned files. These findings do not exclude the containing projects or establish that client-specific conventions are unusable. They concern the [Agent Skills required metadata](https://agentskills.io/specification), not a full conformance or runtime test.

| Index | Repository / file | Observed issue |
| ---: | --- | --- |
| 49 | anbeime/skill / `skills/RuiC-card-skill/RuiC-card-skill/SKILL.md` | YAML frontmatter and substantive task body are present, but name is RuiC-card-skill with uppercase R and C. The required skill-name pattern permits lowercase letters, digits and hyphens only. |
| 370 | heshengtao/super-agent-party / `skills/officeCLI/SKILL.md` | YAML frontmatter and a substantive task body are present, but name is officeCLI and contains uppercase letters. |
| 1518 | second-state/echokit_server / `.claude/skills/echokit-config-generator/SKILL.md` | Frontmatter and a long substantive configuration workflow are present, but name is EchoKit Config Generator, which contains uppercase letters and spaces. |
| 1636 | steel-dev/leaderboard / `.claude/skills/benchmark-discovery/SKILL.md` | The name is valid and task body is substantive, but the one-line description contains 1165 characters, exceeding the 1024-character minimum-format limit. |
| 3335 | zubair-trabzada/ai-marketing-claude / `skills/market-ads/SKILL.md` | File begins with a Markdown title and contains substantial ad-campaign instructions, but has no YAML frontmatter, hence no required name or description fields. README describes Claude Code skills and /market ads invocation. |
| 3335 | zubair-trabzada/ai-marketing-claude / `skills/market-audit/SKILL.md` | File begins with a Markdown title and contains substantial marketing-audit orchestration instructions, but has no YAML frontmatter, hence no required name or description fields. README describes Claude Code skills and /market audit invocation. |
| 3337 | zubair-trabzada/ai-sales-team-claude / `skills/sales-competitors/SKILL.md` | File begins with a Markdown title and contains substantial competitive-intelligence instructions, but has no YAML frontmatter, hence no required name or description fields. README describes Claude Code skills and /sales competitors invocation. |
| 3337 | zubair-trabzada/ai-sales-team-claude / `skills/sales-contacts/SKILL.md` | File begins with a Markdown title and contains substantial decision-maker workflow instructions, but has no YAML frontmatter, hence no required name or description fields. README describes Claude Code skills and standalone/subagent invocation. |

[Full findings, SHA and references](../../data/research/verification-skill-format-audit.json).
