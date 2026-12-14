# Agent Index Metadata Contribution Guide

The Agent index follows the same Markdown-plus-sidecar model as TensorBlock MCP Index.

Add a concise bullet to the relevant docs/*.md category page. Keep the entry's name, primary link, description and category there. The metadata sidecar must not override those fields.

Use data/agent-metadata/{id}.json for official documentation, required host, repository identity and observations, collection provenance, license detection and review scope. The builder merges these fields into data/catalog.json and individual profiles.

Repository identity and descriptive metadata are checked separately from runtime behavior. The bootstrap collection contains no claimed runtime tests and no editorial picks. A detected SPDX license is not a manual license review.

For richer usage information, supply official links and exact documented values for:

- Installation and launch steps.
- Required runtime or host, when applicable.
- Model providers and external service requirements.
- Environment variables, using names only.
- Interfaces and deployment options.
- License text and authoritative project documentation.

Unknown fields should remain unknown. Do not infer compatibility from shared terminology or copy an install command from an unrelated package.

Maintainers record the numeric repository identity and stable ID in `data/id-map.json`, add optional sidecar metadata using the existing schemas, and run:

    npm run catalog:build
    npm run profiles:build
    npm test

Standalone MCP servers should be submitted to [Awesome MCP Servers](https://github.com/TensorBlock/awesome-mcp-servers). An Agent that also exposes an MCP interface may belong in both directories when its complete Agent behavior is supported by evidence.
