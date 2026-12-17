// Contract tests for the Cutver skills catalog:
// enforce valid frontmatter, required section order, token budget, relative link resolution,
// and full catalog coverage in README.md.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_README_LINES = 200;
const MAX_DESCRIPTION_CHARS = 250;
const MAX_SKILL_TOKENS = 700;
const REQUIRED_SECTIONS = [
  "## Activation Contract",
  "## Hard Rules",
  "## Decision Gates",
  "## Execution Steps",
  "## Output Contract",
  "## References",
];

function collectSkills() {
  const skillsDir = path.join(REPO_ROOT, "skills");
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      name: entry.name,
      dir: path.join(skillsDir, entry.name),
      file: path.join(skillsDir, entry.name, "SKILL.md"),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

test("every skill has valid frontmatter, section order, and stays within token budget", () => {
  const skills = collectSkills();
  assert.ok(skills.length >= 12, `expected at least 12 skills, found ${skills.length}`);

  for (const skill of skills) {
    assert.ok(fs.existsSync(skill.file), `missing ${skill.file}`);
    const raw = fs.readFileSync(skill.file, "utf8").replace(/\r\n/g, "\n");
    const lines = raw.split("\n");
    assert.equal(lines[0], "---", `${skill.name}: missing frontmatter start`);
    const endIdx = lines.indexOf("---", 1);
    assert.ok(endIdx > 1, `${skill.name}: missing frontmatter end`);
    const frontmatter = lines.slice(1, endIdx).join("\n");

    assert.match(frontmatter, new RegExp(`^name: ${skill.name}$`, "m"), `${skill.name}: name mismatch`);
    const descMatch = /^description: "(Trigger: .+)"$/m.exec(frontmatter);
    assert.ok(descMatch, `${skill.name}: description must be one quoted line starting with 'Trigger: '`);
    assert.ok(
      descMatch[1].length <= MAX_DESCRIPTION_CHARS,
      `${skill.name}: description length ${descMatch[1].length} exceeds ${MAX_DESCRIPTION_CHARS}`,
    );
    assert.match(frontmatter, /^license: .+$/m, `${skill.name}: missing license`);
    assert.match(frontmatter, /^  author: .+$/m, `${skill.name}: missing metadata.author`);
    assert.match(frontmatter, /^  version: ".+"$/m, `${skill.name}: missing metadata.version`);
    assert.doesNotMatch(raw, /^Keywords:/m, `${skill.name}: forbidden Keywords section`);

    let lastPos = -1;
    for (const heading of REQUIRED_SECTIONS) {
      const pos = raw.indexOf(heading);
      assert.ok(pos > lastPos, `${skill.name}: missing or out-of-order section '${heading}'`);
      lastPos = pos;
    }

    const words = raw.trim().split(/\s+/).filter(Boolean).length;
    const approxTokens = Math.round(words * 1.35);
    assert.ok(
      approxTokens <= MAX_SKILL_TOKENS,
      `${skill.name}: ~${approxTokens} tokens exceeds recommended max ${MAX_SKILL_TOKENS}`,
    );
  }
});

test("README stays under 200 lines, lists every skill, and all relative links resolve", () => {
  const readmePath = path.join(REPO_ROOT, "README.md");
  const readme = fs.readFileSync(readmePath, "utf8").replace(/\r\n/g, "\n");
  const lineCount = readme.trimEnd().split("\n").length;
  assert.ok(lineCount <= MAX_README_LINES, `README.md has ${lineCount} lines (ceiling ${MAX_README_LINES})`);

  for (const skill of collectSkills()) {
    assert.ok(
      readme.includes(`./skills/${skill.name}/SKILL.md`),
      `README.md does not link ./skills/${skill.name}/SKILL.md`,
    );
  }

  const docsToCheck = [readmePath, ...collectSkills().map((s) => s.file)];
  const broken = [];
  for (const file of docsToCheck) {
    const text = fs.readFileSync(file, "utf8");
    for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
      const target = match[1].trim();
      if (!target || /^(https?:|#|mailto:)/.test(target)) continue;
      const [relPath] = target.split("#");
      const resolved = path.resolve(path.dirname(file), relPath);
      if (!fs.existsSync(resolved)) {
        broken.push(`${path.relative(REPO_ROOT, file)} -> ${target}`);
      }
    }
    for (const match of text.matchAll(/`(references\/[^`\s]+)`/g)) {
      const resolved = path.resolve(path.dirname(file), match[1]);
      if (!fs.existsSync(resolved)) {
        broken.push(`${path.relative(REPO_ROOT, file)} -> ${match[1]}`);
      }
    }
  }
  assert.deepEqual(broken, []);
});
