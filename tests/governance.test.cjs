"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {validate, overlaps} = require("../scripts/check-change.cjs");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const plan = require("../changes/atlas-001.json");

function documents(dir = "") {
  return fs.readdirSync(path.join(root, dir), {withFileTypes:true}).flatMap(entry => {
    const name = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) return [".git","node_modules"].includes(entry.name) ? [] : documents(name);
    return entry.isFile() && /\.md$/i.test(name) ? [name] : [];
  });
}

test("one rule owner, import-only entry points and link-only roles", () => {
  assert.equal(read("CLAUDE.md").trim(), "@AGENTS.md");
  const owners = new Map();
  for (const file of documents().filter(f => f.startsWith(".agents/skills/") && f.endsWith("/SKILL.md"))) {
    const body = read(file).replace(/^---\n[\s\S]*?\n---\n/, "");
    for (const block of body.split("\n\n").filter(p => p.length >= 100)) {
      assert(!owners.has(block), "Repeated rule: " + file + " and " + owners.get(block));
      owners.set(block, file);
    }
  }
  for (const file of documents()) {
    if (file === "CLAUDE.md") continue;
    const text = read(file);
    if (file !== "AGENTS.md" && (/(^|\/)(agents|claude|copilot-instructions)\.md$/i.test(file) || file.startsWith(".claude/agents/"))) {
      const body = text.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
      assert.match(body, /AGENTS\.md/, file);
      assert.equal(body.replace(/\[[^\]]+\]\((?:\.\.\/)*AGENTS\.md(?:#[\w-]+)?\)|[·\s]/g, ""), "", file);
    }
    for (const [block,owner] of owners) if (file !== owner) assert(!text.includes(block), "Repeated rule in " + file);
    assert(!/git push (?:origin )?main\b|dangerouslyDisableSandbox/.test(text), file);
  }
});

test("stable rule anchors and local links in the active documentation resolve", () => {
  const anchors = [...read("AGENTS.md").matchAll(/<a id="([\w-]+)">/g)].map(m => m[1]);
  assert.equal(anchors.length, new Set(anchors).size);
  for (const file of documents()) {
    for (const [,url] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:/.test(url)) continue;
      if (!["AGENTS.md","ARCHITECTURE.md","README.md"].includes(file) &&
          !file.startsWith("docs/decisions/") && !/AGENTS\.md|ARCHITECTURE\.md/.test(url)) continue;
      const [name, anchor] = url.split("#");
      const target = name ? path.posix.join(path.posix.dirname(file), name) : file;
      assert(fs.existsSync(path.join(root, target)), file + " -> " + url);
      if (anchor && /^(AGENTS|ARCHITECTURE)\.md$/.test(target))
        assert(read(target).includes('<a id="' + anchor + '">'), file + " -> " + url);
    }
  }
});

test("scope covers both paths and object conflicts, including translated public notes", () => {
  const file = "changes/" + plan.id + ".json";
  assert.deepEqual(validate(plan, plan.id, plan.base, plan.files), []);
  assert.throws(() => validate(plan, plan.id, "0".repeat(40), [file]), /Stale/);
  assert.throws(() => validate(plan, plan.id, plan.base, [file,"release.json"]), /outside/);
  const partial = structuredClone(plan);
  partial.public[partial.regions[0]] = {};
  assert.throws(() => validate(partial, plan.id, plan.base, [file]), /Patch notes/);
  const a = {files:["x","y"],objects:{added:["a"]}};
  const b = {files:["y","z"],objects:{changed:["a"]}};
  assert.deepEqual(overlaps(a,b), {files:["y"], objects:["a"]});
});

test("all entry points lead to the Strata review before regional instructions",()=>{
  const index = read("AGENTS.md");
  const start = index.indexOf(".agents/skills/atlas-strata/SKILL.md");
  assert(start>0 && start<index.indexOf(".agents/skills/atlas-governance/SKILL.md"));
  assert(start<index.indexOf('<a id="regions">'));
  for (const file of ["README.md","ARCHITECTURE.md",".claude/agents/researcher.md",
    ".agents/skills/atlas-governance/SKILL.md",".agents/skills/atlas-development/SKILL.md"])
    assert(read(file).includes("AGENTS.md#strata"),file);
  assert(read(".agents/skills/atlas-governance/SKILL.md").includes("changes/strata-first.json"));
  assert.equal(JSON.parse(read("package.json")).scripts.strata,"node scripts/strata.cjs");
});
