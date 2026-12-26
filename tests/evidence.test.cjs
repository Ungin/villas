"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {project} = require("../scripts/atlas-adapters.cjs");
const {inspect, report, select} = require("../scripts/check-evidence.cjs");
const profiles = require("../regions/profiles.json");
const journal = require("../research/israel/evidence.json");

test("C3 separates structures and reuses one fieldwork origin across publications", () => {
  const result = report("israel");
  const building = select(result, "--claim", "claim:il:c3-rooms");
  const press = select(result, "--claim", "claim:il:c3-treading-floors");
  assert.equal(building.rows[0].site, "ibreika-villa");
  assert.equal(press.rows[0].site, "ibreika-wine");
  assert.notEqual(building.rows[0].subject, press.rows[0].subject);
  assert.deepEqual(building.rows[0].supportOrigins, press.rows[0].supportOrigins);
  assert.equal(building.rows[0].supportOrigins.length, 1);
  assert.equal(building.rows[0].value, 3);
  assert.equal(press.rows[0].value, 2);
  assert.deepEqual(press.rows[0].evidence.map(c => [c.source,c.locator,c.pdfPage,c.figure]), [
    ["ibreika","C3",undefined,"8"],["ib2021","161–166",9,"7"]
  ]);
});

test("the villa revision has explicit counterevidence and a live alternative without a winner", () => {
  const result = report("israel");
  const {rows, relations} = select(result, "--claim", "claim:il:c3-villa");
  assert.deepEqual(rows.slice(0,2).map(r => [r.kind,r.release]), [["interpretation",48],["uncertain",49]]);
  const discussion = rows[1].evidence.filter(c => c.source === "ib2021");
  assert.deepEqual(discussion.map(c => [c.locator,c.pdfPage,c.role]), [
    ["160",8,"supports"],["183",31,"challenges"]
  ]);
  assert(relations.some(r => r.current && r.kind === "alternative" &&
    r.left === rows[1].ref && r.right === "claim:il:c3-synagogue@1"));
  const source = select(result, "--source", "ib2021");
  assert.equal(source.rows.filter(r => r.ref === rows[1].ref).length, 1);
  assert(!source.rows.some(r => r.ref === rows[0].ref));
  assert(source.rows.some(r => r.site === "ibreika-wine"));
  assert.equal(select(result, "--source", "ibreika").rows.some(r => r.ref === rows[0].ref), true);
  assert.throws(() => select(result, "--source", "missing"), /Unknown source/);
});

test("all regional catalogues retain their notes, version keys, links and RIS inputs", () => {
  for (const region of Object.keys(profiles)) {
    const data = project(region);
    const snapshot = JSON.stringify(data);
    const {summary, legacy} = inspect(data, region === "israel" ? journal : undefined);
    assert.equal(summary.catalogue.records, data.sites.length);
    assert.equal(summary.catalogue.citations, data.citations.length);
    assert.equal(summary.legacy.notes, data.claims.length);
    assert.equal(summary.legacy.links, data.claims.reduce((sum,r) => sum + r.sources.length, 0));
    assert.equal(JSON.stringify(data), snapshot);
    assert.deepEqual(legacy.map(n => n.references.map(r => r.source)), data.claims.map(r => r.sources));
    assert.equal(report(region).summary.region, region);
  }
  assert.throws(() => report("../other"), /Unknown region/);
});

test("an indirect mention and multiple pages are review candidates, never promoted implicitly", () => {
  const data = project("israel");
  data.claims = [{site:"ibreika-villa", kind:"uncertain", sources:["ib2021"], ru:"?"},
    {site:"ibreika-dinars", kind:"reported", sources:["ibreika"], ru:"?"}];
  const result = inspect(data);
  const [many, mention] = select(result, "--legacy").map(row => row.references[0]);
  assert.deepEqual(many.candidates.map(c => c.pdfPage), [8,31]);
  assert(!many.located);
  assert(mention.indirect);
  assert.equal(result.summary.legacy.ambiguous, 1);
  assert.equal(result.summary.legacy.indirect, 1);
  assert.equal(result.summary.reviewed.claims, 0);
});

test("the PR comparison protects deleted journals, old anchors and source identities", () => {
  const catalogue = project("israel");
  const prior = {catalogue, journal};
  assert.doesNotThrow(() => inspect(catalogue, journal, prior));
  assert.throws(() => inspect(catalogue, undefined, prior), /Removed evidence/);
  const next = structuredClone(journal);
  next.citations[0].figure = "99";
  assert.throws(() => inspect(catalogue, next, prior), /history/);
  const changed = structuredClone(catalogue);
  changed.records.find(row => row.key === "ib2021").resource = "https://example.org/other";
  assert.throws(() => inspect(changed, journal, prior), /Historical source/);
  const anchors = structuredClone(catalogue);
  anchors.citations.find(c => c.site === "ibreika-villa" && c.pdfPage === 8).pdfPage = 31;
  assert.throws(() => inspect(anchors, journal, prior), /citation/);
});
