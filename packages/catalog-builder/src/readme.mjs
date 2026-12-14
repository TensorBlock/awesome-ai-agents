export function updateReadme(readme, catalog, categories) {
  const count = value => value.toLocaleString("en-US");
  const coverage = `**${count(catalog.length)} GitHub projects** across **${categories.length} categories**`;
  const groups = [
    ["Agent applications", ["agent"]],
    ["Frameworks and platforms", ["framework", "platform"]],
    ["Agent infrastructure", ["infrastructure"]],
  ];
  const table = groups.map(([title, kinds]) => {
    const pages = categories.filter(category => kinds.includes(category.kind));
    const total = catalog.filter(entry => kinds.includes(entry.kind)).length;
    return [
      "<details>",
      `<summary><strong>${title}</strong> · ${count(total)} projects</summary>`,
      "",
      "| Category | Projects |", "| --- | ---: |",
      ...pages.map(category => `| [${category.name}](docs/${category.file}) | ${catalog.filter(entry => entry.category === category.name).length} |`),
      "", "</details>",
    ].join("\n");
  }).join("\n\n");
  for (const [name, content] of [["coverage", coverage], ["categories", table]]) {
    const start = `<!-- ${name}:start -->`;
    const end = `<!-- ${name}:end -->`;
    if (readme.split(start).length !== 2 || readme.split(end).length !== 2 || readme.indexOf(start) >= readme.indexOf(end)) {
      throw new Error("Missing or duplicate README markers: " + name);
    }
    const left = readme.indexOf(start) + start.length;
    readme = readme.slice(0, left) + "\n" + content + "\n" + readme.slice(readme.indexOf(end));
  }
  return readme;
}
