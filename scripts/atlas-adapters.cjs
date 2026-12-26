"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {catalogue, key} = require("../engine/publications/catalogue.cjs");
const runtime = require("../engine/publications/runtime.js");
const readFile = file => fs.readFileSync(path.resolve(__dirname, "..", file), "utf8");

// Only for trusted, checked-in application code. VM isolates legacy global names.
function reader(read) {
  const context = vm.createContext({
    StrataPublications:runtime, localStorage:{getItem:() => "ru"}, window:{addEventListener() {}}, location:{hash:""}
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
  r.load("regions/israel/", ["guide"]);
  const {IL, ILRecords, PERIODS, collections, atlas, villas} = r.get(
    "({IL, ILRecords, PERIODS, collections:{caesarea:IL_CAESAREA, sharon:IL_SHARON," +
    "akko:IL_AKKO, beersheba:IL_BEERSHEBA}, atlas:ARCH_SITES, villas:SITES})");
  const entries = Object.entries(collections).flatMap(([collection, data]) =>
    Object.entries(data.sources).map(([key, source]) => ({
      key, collection, source, work:ILRecords.work(key), role:ILRecords.sourceRole.get(key)
    })));
  assert.equal(entries.length, Object.keys(IL.sources).length, "Overlapping source dictionaries");
  const classification = r.get("({scopes:Object.keys(ILRecords.scopes), " +
    "rows:ARCH_SITES.map(s=>({id:s.id,scope:ILRecords.byId.get(s.id).scope,...ILGuide.entry(s)}))})");
  return {entries, classification, labels:r.get("ILGuide.labels"), places:IL.places, original, atlas, villas, periods:PERIODS, zones:IL.zones,
    pages:["index.html","akko.html","beersheba.html"]};
}

function coastal(read, region, extras) {
  const r = reader(read);
  const prefix = "regions/" + region + "/";
  r.load(prefix, ["periods","sites-data",...extras,"images","region"]);
  const {periods, sites, images, mapText, timelineText, horizon, reading} = r.get("ATLAS");
  const data = {periods, sites, images, mapText, timelineText, horizon, reading};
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

function project(region, read = readFile) {
  const data = load(region, read);
  const records = [], sites = [], citations = [], claims = [], links = [], reading = [];
  const pub = data.publications;
  const figures = [];
  function addFigures(owner, rows) {
    for (const {url, n, ...caption} of rows ?? []) {
      const file = register(url);
      file.kind = "image";
      figures.push({...owner, href:url, number:n, caption});
    }
  }
  const {register, complete} = runtime.registry(pub);
  function related(site, row, view) {
    register(row.url);
    links.push({site, view, href:row.url, label:row.label});
  }
  if (data.entries) {
    for (const entry of data.entries) {
      addFigures({source:entry.key}, entry.source.figures);
      records.push(runtime.sourceRow(entry));
      runtime.sourceFile(register(entry.source.url), entry.source);
    }
    for (const {id, links} of data.atlas) {
      sites.push(id);
      for (const link of links) related(id, link, "atlas");
    }
    for (const {id, links} of data.villas) {
      // A map view is not evidence that two records describe one excavation.
      sites.push("villas/" + id);
      for (const link of links) related("villas/" + id, link, "villas");
    }
    for (const place of data.places) {
      addFigures({site:place.id}, place.figures);
      citations.push(...runtime.references(place));
      for (const note of place.evidence ?? []) claims.push({...note, site:place.id});
    }
  } else {
    const seen = new Set();
    for (const site of data.sites) {
      sites.push(site.id);
      for (const entry of site.bibliography) {
        const record = runtime.inlineRow(entry, key);
        if (!seen.has(record.key)) {
          register(record.href);
          records.push(record);
          seen.add(record.key);
        }
        citations.push({site:site.id, source:record.key});
      }
      for (const link of site.links) related(site.id, link, "atlas");
      for (const [ru, en, url, tr] of data.guide?.resources[site.id] ?? [])
        related(site.id, {url, label:{ru, en, tr}}, "guide");
    }
    for (const [author, title, href] of data.reading ?? []) {
      register(href);
      reading.push({author, title, href});
    }
  }
  return catalogue({region, sites, records, citations, claims, files:complete(), links, reading, figures});
}

module.exports = {adapters, load, readFile, project};
