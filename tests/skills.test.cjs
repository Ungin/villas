"use strict";

const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const folder = ".agents/skills";
const read = file => fs.readFileSync(path.join(root, file), "utf8");

// Local checks are intentionally independent of the full upstream YAML validator in CI.
test("all skills are discoverable, scoped, short and cross-linked by relative path", () => {
  const index = read("AGENTS.md");
  const dirs = fs.readdirSync(path.join(root,folder));
  assert(dirs.length);
  for (const name of dirs) {
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert(name.length <= 64);
    const file = folder + "/" + name + "/SKILL.md";
    assert(index.includes("(" + file + ")"), "Unregistered skill " + file);
    const text = read(file);
    const match = text.match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/);
    assert(match && match[2].trim(),file);
    const front = match[1];
    assert(front.split("\n").includes("name: " + name),file);
    const description = front.match(/^description: (.+)$/m)?.[1].trim();
    assert(description && [...description].length <= 1024,file);
    assert(text.split("\n").length <= 500,"Move details to references/ in " + file);
    for (const [,href] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https:\/\//.test(href)) continue;
      const [relative, anchor] = href.split("#");
      const target = relative ? path.posix.join(path.posix.dirname(file), relative) : file;
      assert(!path.isAbsolute(relative) && !target.startsWith("../"),href);
      assert(fs.existsSync(path.join(root,target)),file + " -> " + href);
      if (anchor) assert(read(target).includes('<a id="' + anchor + '">'),href);
    }
  }
});
