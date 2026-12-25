"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {load, project, readFile} = require("../scripts/atlas-adapters.cjs");
const profiles = require("../regions/profiles.json");
const {documentUrl} = require("../engine/publications/catalogue.cjs");
const {decide} = require("../engine/publications/access.cjs");

test("each projection is deterministic and reads no other region", () => {
  for (const region of Object.keys(profiles)) {
    const first = project(region, file => {
      if (file.startsWith("regions/")) assert(file.startsWith("regions/" + region + "/"), file);
      else assert.equal(region, "israel", file);
      return readFile(file);
    });
    assert.equal(first.region, region);
    assert.equal(JSON.stringify(first), JSON.stringify(project(region)));
    assert(first.citations.length && first.resources.length);
    for (const item of first.resources.filter(r => !r.grant))
      assert.equal(decide(item, {scope:"private-research",asOf:"2026-12-25"}).cache, false);
  }
});

test("Israel preserves all references, evidence, roles, aliases and PDF locators", () => {
  const d = load("israel"), out = project("israel");
  assert.equal(out.records.length, d.entries.length);
  assert.equal(out.works.length, new Set(d.entries.map(r => r.work)).size);
  assert.equal(out.links.length, [...d.atlas,...d.villas].flatMap(s => s.links).length);
  assert.deepEqual(out.citations, structuredClone(d.places.flatMap(p => p.references.map(([source, locator, pdfPage]) =>
    ({site:p.id, source, locator, pdfPage, mention:!!p.mentions?.includes(source)})))));
  assert.equal(out.claims.length, d.places.flatMap(p => p.evidence ?? []).length);
  for (const row of d.entries) {
    const record = out.records.find(r => r.key === row.key);
    assert.equal(record.role, row.role);
    assert.equal(record.doi, row.source.doi);
    assert.equal(record.citation, row.source.citation);
  }
  assert(out.works.find(w => w.key === "nhef").variants.includes("ifsharPlan"));
  assert(out.citations.some(c => c.site === "tel-ifshar" && c.source === "ifsharPlan" && c.pdfPage === 18));
});

test("coastal references retain exact text, type, fragments and rows without links", () => {
  for (const region of ["bodrum","pontus"]) {
    const d = load(region), out = project(region);
    const byId = new Map(out.records.map(r => [r.key,r]));
    const original = d.sites.flatMap(s => s.bibliography.map(b => [s.id, b.ref, b.type, b.url]));
    const restored = out.citations.map(c => {
      const b = byId.get(c.source);
      return [c.site, b.ref, b.type, b.href];
    });
    assert.deepEqual(restored, structuredClone(original));
    if (region === "pontus") assert(restored.some(row => !row[3]));
  }
});

test("Bodrum keeps the regional reading list, site PDF links and journal evidence distinct", () => {
  const d = load("bodrum"), out = project("bodrum");
  const records = new Map(out.records.map(r => [r.key,r]));
  assert.equal(out.reading.length, d.reading.length);
  assert.equal(out.resources.filter(r => r.kind === "pdf").length, d.publications.papers.size);
  for (const site of d.sites) {
    const urls = new Set([
      ...out.citations.filter(c => c.site === site.id).map(c => records.get(c.source).resource),
      ...out.links.filter(l => l.site === site.id).map(l => documentUrl(l.href))
    ]);
    for (const pdf of d.guide.sitePdfs(site)) {
      assert(urls.has(pdf.url), site.id);
      const f = out.resources.find(r => r.url === pdf.url);
      assert.equal(f.bytes, pdf.bytes);
      assert.equal(f.sha256, pdf.sha256);
      assert.equal(f.rightsHint.code, pdf.rights);
      assert(!f.grant);
    }
  }
  for (const [landing, pdf] of d.publications.journalFiles)
    assert.equal(out.resources.find(r => r.url === landing).fullText, pdf);
});
