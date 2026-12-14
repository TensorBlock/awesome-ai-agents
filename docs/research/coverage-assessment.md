# Initial directory coverage assessment

> **Historical snapshot: 2026-12-09.** This assessment predates the [systematic expansion](systematic-expansion.md). It did not change any listings. See the [current directory](../../README.md#browse-by-category) for live counts.

## Findings

The initial directory covered 1,289 agent-related repositories, including 514 applications. The rest included host-specific packs, frameworks, platforms and infrastructure. It was not a comprehensive inventory of GitHub agents.

Discovery relied mainly on 16 overlapping directories. We had not yet searched GitHub systematically, and the parsers missed some kinds of links. Neither the number of projects nor the number of categories tells us what proportion of eligible projects we found.

## Evidence

1. We took the top 25 results by stars for each of 10 targeted GitHub queries. Of 241 unique results, 50 were listed, 2 were awaiting review, 10 had been excluded and 179 were new to the candidate pool.
2. The sample was not random and included unrelated tools, courses and resources. The 179 new candidates are not a count of missing agents or a basis for estimating overall coverage.
3. README checks identified previously undiscovered projects including [HolmesGPT](https://github.com/HolmesGPT/holmesgpt), [TGO](https://github.com/tgoai/tgo), [JoyAgent-JDGenie](https://github.com/jd-opensource/joyagent-jdgenie), [last30days-skill](https://github.com/mvanhorn/last30days-skill) and [Education Agent Skills](https://github.com/GarethManning/education-agent-skills). We recorded the evidence without running these projects.
4. The parser extracted only direct GitHub links. Of 96 project links in TiorAI's README, only 2 pointed directly to GitHub repositories. Other sources may have covered some of the remaining 94.
5. Coding (97), finance (77) and healthcare (52) had more entries than education (4), customer support (4), law (3) and DevOps/SRE (6). Small counts alone do not establish gaps, but direct searches found relevant new candidates.

## Proposed follow-up at the time

- Keep the MCP directory format and search by topic, name, description, domain, English and Chinese terms, creation date, activity and star range.
- Account for pagination limits and record queries, timestamps and repository IDs.
- Follow official GitHub links from project homepages and category pages, deduplicating by numeric ID.
- Prioritize underrepresented domains and the 346 held candidates, distinguishing missed projects from deliberate exclusions.
- Compare against independent domain lists and track new discoveries across successive batches before judging coverage stable.

## Data

- [Queries and matches](../../data/research/github-coverage-probe.json)
- [Confirmed discovery gaps](../../data/research/confirmed-coverage-gaps.json)
- [Original collection report](../collection-report.md)

No coverage percentage is reported because there is no reliable count of all eligible GitHub projects.
