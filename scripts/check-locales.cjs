"use strict";

const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const path = require("node:path");
const {JSDOM} = require("jsdom");
const profiles = require("../regions/profiles.json");
const {languages, compare, requireComplete} = require("../engine/localization.cjs");
const {load, readFile} = require("./atlas-adapters.cjs");

function inventory(region, profile, read = readFile) {
  const data = load(region, read);
  const tags = languages(profile);
  const fields = Object.create(null);
  function add(key, values) {
    assert(!Object.hasOwn(fields, key), "Duplicate translation key: " + key);
    fields[key] = Object.fromEntries(tags.map(tag => [tag, values[tag]]));
  }
  function walk(value, key) {
    if (value === null || typeof value !== "object") return;
    if (tags.some(tag => typeof value[tag] === "string")) add(key, value);
    for (const [name, child] of Object.entries(value)) {
      if (name === "collection") continue; // zone points back to the original source dictionary
      const part = Array.isArray(value) ? child?.id ?? name : name;
      walk(child, key + "/" + part);
    }
  }
  for (const section of ["periods","original","places","sites","images","zones","horizon"]) walk(data[section], section);
  for (const {key, source} of data.entries ?? []) walk(source, "sources/" + key);

  // Historical map dictionaries store language first, then a nested message key.
  const messages = new Map();
  function visit(tag, object, key) {
    if (typeof object === "string") {
      if (!messages.has(key)) messages.set(key, {});
      messages.get(key)[tag] = object;
    } else if (object && typeof object === "object") {
      for (const [k, v] of Object.entries(object)) visit(tag, v, key + "/" + k);
    }
  }
  for (const group of ["mapText","timelineText"])
    for (const tag of tags) visit(tag, data[group]?.[tag], group);
  for (const [group, labels] of Object.entries(data.labels ?? {}))
    for (const [id, [ru, en, he]] of Object.entries(labels)) add("guide/" + group + "/" + id, {ru, en, he});
  for (const [site, rows] of Object.entries(data.guide?.resources ?? {}))
    rows.forEach(([ru, en, , tr], i) => add("reading/" + site + "/" + i, {ru, en, tr}));
  for (const [key, translations] of messages) add(key, translations);

  for (const page of data.pages ?? []) {
    const {window} = new JSDOM(read(page));
    window.document.querySelectorAll("[data-en], [data-i18n]").forEach((element, i) => {
      const key = element.dataset.i18n || element.id || String(i);
      const values = Object.fromEntries(tags.map(tag => [tag, element.getAttribute("data-" + tag)]));
      values.ru ??= element.textContent;
      add(page + "/" + key, values);
    });
    window.close();
  }
  return fields;
}

function gitBase(sha) {
  assert.match(sha, /^[a-f0-9]{40}$/);
  const options = {cwd:path.resolve(__dirname, ".."), encoding:"utf8", maxBuffer:16*1024*1024};
  const list = execFileSync("git", ["ls-tree","-r","--name-only",sha], options).split("\n");
  return file => {
    // Before the first profile existed the three legacy adapters already did.
    if (file === "regions/profiles.json" && !list.includes(file)) return JSON.stringify(profiles);
    return execFileSync("git", ["show",sha + ":" + file], options);
  };
}

function check(baseRead, {strict = false, details = false} = {}) {
  let blocked = 0;
  const baseProfiles = baseRead ? JSON.parse(baseRead("regions/profiles.json")) : profiles;
  for (const [region, old] of Object.entries(baseProfiles)) {
    assert(Object.hasOwn(profiles, region), "Removed region: " + region);
    for (const tag of languages(old))
      assert.equal(profiles[region].locales[tag], old.locales[tag], "Removed or changed locale: " + tag);
  }
  for (const [region, profile] of Object.entries(profiles)) {
    const fields = inventory(region, profile);
    requireComplete(profile,fields);
    const before = strict ? {} : !baseRead ? fields :
      Object.hasOwn(baseProfiles, region) ? inventory(region, baseProfiles[region], baseRead) : {};
    const result = compare(profile, fields, before);
    const gaps = [...result.debt, ...result.blocked];
    const missing = Object.fromEntries(languages(profile).map(tag =>
      [tag, gaps.filter(item => item.absent?.includes(tag)).length]));
    console.log(JSON.stringify({region, mode:strict ? "strict" : baseRead ? "diff" : "inventory",
      fields:Object.keys(fields).length, missing, blocked:result.blocked.length,
      review:result.review.length, ...(details ? result : {examples:result.blocked.slice(0,5)})}));
    blocked += result.blocked.length;
  }
  assert.equal(blocked, 0, "Incomplete or removed translations");
}

if (require.main === module) {
  let base;
  if (process.argv.includes("--diff")) {
    const options = {cwd:path.resolve(__dirname, ".."), encoding:"utf8", stdio:["ignore","pipe","ignore"]};
    const result = require("node:child_process").spawnSync("git",
      ["rev-parse","--verify","origin/main"], options);
    if (result.status === 0) base = gitBase(result.stdout.trim());
    else console.warn("No origin/main. Translation inventory only. PR gate requires a full Git checkout.");
  }
  check(base, {strict:process.argv.includes("--strict"), details:process.argv.includes("--details")});
}
module.exports = {inventory, check, gitBase};
