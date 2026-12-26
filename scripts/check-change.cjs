"use strict";

const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const {validateStrata} = require("./strata.cjs");
const {missing} = require("../engine/localization.cjs");
const profiles = require("../regions/profiles.json");
const root = path.resolve(__dirname, "..");

function validate(plan, id, main, files) {
  if (Object.hasOwn(plan,"strata")) validateStrata(plan.strata);
  assert.match(id, /^[a-z][a-z0-9-]+$/);
  assert.equal(plan.id, id);
  assert.match(plan.base, /^[0-9a-f]{40}$/);
  assert.equal(plan.base, main, "Stale plan: refresh the base and rerun tests");
  for (const key of ["owner","goal","problem","solution","model","bibliography","interpretations","ui","rollback"])
    assert(typeof plan[key] === "string" && plan[key].trim(), key);
  for (const key of ["regions","components","files","risks","tests"]) {
    const values = plan[key];
    assert(Array.isArray(values) && values.length && values.every(x => typeof x === "string" && x.trim()), key);
    assert.equal(new Set(values).size, values.length, key);
  }
  const ids = ["added","changed","removed"].flatMap(key => {
    const values = plan.objects[key];
    assert(Array.isArray(values) && values.every(x => typeof x === "string" && x.trim()), key);
    return values;
  });
  assert.equal(new Set(ids).size, ids.length, "Overlapping object changes");
  assert(files.includes("changes/" + id + ".json"), "Missing current proposal");
  assert.deepEqual(files.filter(file => !plan.files.includes(file)), [], "File outside proposed scope");
  // A prospective region may submit a bare design proposal. No runtime paths,
  // catalogue IDs or public release notes can ride on this exception.
  const ideaOnly = plan.files.length===1 && files.length===1 && !ids.length &&
    !!plan.strata?.proposal && Object.keys(plan.public ?? {}).length===0;
  for (const region of plan.regions) {
    if (ideaOnly && !Object.hasOwn(profiles,region)) {
      assert.match(region,/^[a-z][a-z0-9-]*$/);
      continue;
    }
    assert(Object.hasOwn(profiles, region), "Missing profile for " + region);
    assert.deepEqual(missing(profiles[region], plan.public?.[region] ?? {}), [], "Patch notes: " + region);
  }
  return plan.files.filter(file => !files.includes(file));
}

// The PR check applies to a new proposal only. Historical plans remain readable.
function validateNew(plan, id, main, files) {
  assert(Object.hasOwn(plan,"strata"),"Missing strata · see AGENTS.md#strata");
  return validate(plan, id, main, files);
}

function overlaps(a, b) {
  const intersect = (x, y) => x.filter(item => y.includes(item));
  const ids = p => Object.values(p.objects).flat();
  return {files: intersect(a.files, b.files), objects: intersect(ids(a), ids(b))};
}

function git(...args) {
  return execFileSync("git", args, {cwd:root, encoding:"utf8", maxBuffer:16*1024*1024});
}

if (require.main === module) {
  const [id, ...others] = process.argv.slice(2);
  assert.match(id ?? "", /^[a-z][a-z0-9-]+$/, "Usage: node scripts/check-change.cjs <id> [other-plan.json ...]");
  const plan = JSON.parse(fs.readFileSync(path.join(root, "changes", id + ".json"), "utf8"));
  const main = git("rev-parse", "--verify", "origin/main").trim();
  git("merge-base", "--is-ancestor", main, "HEAD");
  assert.equal(git("status", "--porcelain").trim(), "", "Check a clean commit");
  const files = git("diff", "--name-only", "-z", "--no-renames", main, "HEAD").split("\0").filter(Boolean);
  const unused = validateNew(plan, id, main, files);
  for (const other of others) {
    const conflicts = overlaps(plan, JSON.parse(fs.readFileSync(other, "utf8")));
    assert.deepEqual(conflicts, {files:[], objects:[]}, "Concurrent scope: " + JSON.stringify(conflicts));
  }
  console.log(JSON.stringify({id, main, head:git("rev-parse","HEAD").trim(), files, unused, compared:others.length}));
  const {check, gitBase} = require("./check-locales.cjs");
  const baseline = gitBase(main);
  require("./site-release.cjs").compareReleases(JSON.parse(baseline("regions/profiles.json")),profiles);
  check(baseline);
}

module.exports = {validate, validateNew, overlaps};
