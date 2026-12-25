"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {languages, missing, compare} = require("../engine/localization.cjs");
const {inventory} = require("../scripts/check-locales.cjs");
const profiles = require("../regions/profiles.json");
const {adapters} = require("../scripts/atlas-adapters.cjs");

test("a new locale profile requires no change in the engine", () => {
  const profile = {locales:{fr:"ltr",ar:"rtl","pt-BR":"ltr"}};
  const complete = {fr:"Carte",ar:"خريطة","pt-BR":"Mapa"};
  assert.deepEqual(missing(profile, complete), []);
  assert.deepEqual(missing(profile, {...complete,fr:"  ",ar:"TODO"}), ["fr","ar"]);
  assert.deepEqual(missing(profile, Object.create(complete)), languages(profile));
  assert.throws(() => languages({locales:{}}));
  assert.throws(() => languages({locales:{fr:"auto"}}));
  assert.throws(() => languages({locales:{"not a tag":"ltr"}}));
});

test("debt is per field, never a counter that can mask a regression elsewhere", () => {
  const p = {locales:{en:"ltr",he:"rtl"}};
  const old = {a:{en:"Map"}, b:{en:"Site"}, c:{en:"Map",he:"מפה"}};
  const now = {a:{en:"Map",he:"מפה"}, b:{en:"Sites"}, c:{en:"Atlas",he:"מפה"}, d:{en:"Location"}};
  const result = compare(p, now, old);
  assert.deepEqual(result.blocked.map(x => x.key), ["b","d"]);
  assert.deepEqual(result.review.map(x => x.key), ["a","c"]);
  assert.equal(compare(p, old, old).debt.length, 2);
  assert.equal(compare(p, {}, old).blocked.length, 3);
});

test("every live region has an adapter, tracked names and periods", () => {
  assert.deepEqual(Object.keys(profiles).sort(), Object.keys(adapters).sort());
  for (const [region, profile] of Object.entries(profiles)) {
    const keys = Object.keys(inventory(region, profile));
    assert(keys.some(k => k.startsWith("periods/")), region);
    assert(keys.some(k => k.endsWith("/name") && !k.startsWith("periods/")), region);
  }
});

test("editing a real legacy field without its required translations fails", () => {
  const old = inventory("israel", profiles.israel);
  const key = "index.html/0";
  assert(old[key].en && old[key].ru);
  const now = {...old, [key]:{...old[key], en:"Changed", he:""}};
  assert.deepEqual(compare(profiles.israel, now, old).blocked, [{key, absent:["he"]}]);
});
