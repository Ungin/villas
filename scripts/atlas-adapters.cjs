"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const readFile = file => fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");

// Only for trusted, checked-in application code. VM isolates legacy global names.
function reader(read) {
  const context = vm.createContext({
    localStorage:{getItem:() => "ru"}, window:{addEventListener() {}}, location:{hash:""}
  });
  const run = (code, filename) => vm.runInContext(code, context, {filename, timeout:5000});
  return {
    load(prefix, names) {
      for (const name of names) {
        const file = prefix + name + ".js";
        run(read(file), file);
      }
    },
    get: expression => run(expression, "adapter")
  };
}

function israel(read) {
  const r = reader(read);
  r.load("", ["periods","data","sites-data"]);
  const original = structuredClone(r.get("({atlas:ARCH_SITES,villas:SITES})"));
  r.load("regions/israel/", ["caesarea","sharon","bibliography","akko","beersheba","records","catalog"]);
  const {IL, ILRecords, PERIODS, collections, atlas, villas} = r.get(
    "({IL, ILRecords, PERIODS, collections:{caesarea:IL_CAESAREA, sharon:IL_SHARON," +
    "akko:IL_AKKO, beersheba:IL_BEERSHEBA}, atlas:ARCH_SITES, villas:SITES})");
  const entries = Object.entries(collections).flatMap(([collection, data]) =>
    Object.entries(data.sources).map(([key, source]) => ({
      key, collection, source, work:ILRecords.work(key), role:ILRecords.sourceRole.get(key)
    })));
  assert.equal(entries.length, Object.keys(IL.sources).length, "Overlapping source dictionaries");
  return {entries, places:IL.places, original, atlas, villas, periods:PERIODS, zones:IL.zones,
    pages:["index.html","akko.html","beersheba.html"]};
}

function coastal(read, region, extras) {
  const r = reader(read);
  const prefix = "regions/" + region + "/";
  r.load(prefix, ["periods","sites-data",...extras,"images","region"]);
  const {periods, sites, images, mapText} = r.get("ATLAS");
  const data = {periods, sites, images, mapText};
  if (region === "bodrum") {
    r.load(prefix, ["publications","guide"]);
    data.publications = r.get("BODRUM_PUBLICATIONS");
    data.guide = r.get("BODRUM_GUIDE");
  }
  return data;
}

const adapters = {
  israel,
  bodrum: read => coastal(read, "bodrum", ["myndos", "east"]),
  pontus: read => coastal(read, "pontus", [])
};

function load(region, read = readFile) {
  assert(Object.hasOwn(adapters, region), "Missing region adapter: " + region);
  return adapters[region](read);
}

module.exports = {adapters, load, readFile};
