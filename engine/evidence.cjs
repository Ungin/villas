"use strict";

const assert = require("node:assert/strict");

function fields(row, required, optional = []) {
  assert(row && typeof row === "object" && !Array.isArray(row), "Expected an object");
  for (const k of required) assert(Object.hasOwn(row, k), "Missing " + k);
  for (const [k, v] of Object.entries(row)) {
    assert(required.includes(k) || optional.includes(k), "Unknown field " + k);
    if (k === "value" && (Number.isFinite(v) || typeof v === "boolean")) continue;
    if (k === "pdfPage" || k === "revision" || k === "release") {
      assert(Number.isSafeInteger(v) && v > 0, "Invalid " + k);
    } else if (k === "evidence" || k === "revisions") {
      assert(Array.isArray(v) && v.length, "Empty " + k);
    } else {
      assert(typeof v === "string" && v && v.trim() === v, "Invalid " + k);
      if (k === "date" || k === "checkedOn") {
        const day = new Date(v);
        assert(/^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(+day) &&
          day.toISOString().slice(0, 10) === v, "Invalid " + k);
      }
    }
  }
}

const sections = ["origins", "subjects", "citations", "claims", "relations"];

function index(journal, region) {
  assert.equal(journal.schema, 1, "Unknown evidence schema");
  assert.equal(journal.region, region, "Wrong region");
  const names = ["schema", "region", ...sections];
  for (const name of Object.keys(journal)) assert(names.includes(name), "Unknown section " + name);
  const maps = {}, ids = new Set();
  for (const name of sections) {
    assert(Array.isArray(journal[name]), "Missing " + name);
    maps[name] = new Map();
    for (const row of journal[name]) {
      assert(typeof row.id === "string" && /^[a-z][a-z0-9:._-]*$/.test(row.id), "Invalid ID");
      assert(!ids.has(row.id), "Duplicate ID " + row.id);
      ids.add(row.id);
      maps[name].set(row.id, row);
    }
  }
  return maps;
}

// A revision number is its position in one claim's history. Everything it
// references must survive too, even if the latest revision no longer uses it.
function checkHistory(previous, current, region) {
  const before = index(previous, region);
  for (const name of sections) {
    for (const [id, row] of before[name]) {
      const next = current[name].get(id);
      assert(next, "Removed history " + id);
      const prefix = name === "claims" ?
        {...next, revisions:next.revisions.slice(0, row.revisions.length)} : next;
      assert.deepStrictEqual(prefix, row, "Rewritten history " + id);
    }
  }
}

function lookup(map, id, label) {
  assert(map.has(id), "Unknown " + label + " " + id);
  return map.get(id);
}

function validateCitations(catalogue, {origins, subjects, citations}) {
  const sites = new Set(catalogue.sites);
  const sources = new Map(catalogue.records.map(r => [r.key, r]));
  const bySite = Map.groupBy(catalogue.citations, row => row.site);
  const indirect = new Set();
  for (const row of origins.values()) fields(row, ["id", "description"]);
  for (const row of subjects.values()) {
    fields(row, ["id", "site", "description"]);
    assert(sites.has(row.site), "Unknown site " + row.site);
  }
  for (const row of citations.values()) {
    fields(row, ["id", "site", "source", "origin", "checkedOn", "reading"],
      ["locator", "pdfPage", "section", "figure", "table", "note"]);
    lookup(origins, row.origin, "origin");
    lookup(sources, row.source, "source");
    assert(["abstract", "excerpt", "full"].includes(row.reading), "Invalid reading " + row.id);
    assert(row.locator || row.pdfPage || row.section || row.figure || row.table || row.note,
      "Missing locator " + row.id);
    // A printed locus and a PDF offset must come from the SAME catalogue row.
    const matches = (bySite.get(row.site) ?? []).filter(c => c.source === row.source &&
      (c.locator ?? undefined) === row.locator && (c.pdfPage ?? undefined) === row.pdfPage);
    assert.equal(matches.length, 1, "Unknown or ambiguous citation " + row.id);
    if (matches[0].mention) indirect.add(row.id);
  }
  return {indirect, sources};
}

function validateClaims({subjects, citations, claims}, indirect) {
  const versions = new Map();
  for (const claim of claims.values()) {
    fields(claim, ["id", "subject", "predicate", "scope", "revisions"]);
    const {site} = lookup(subjects, claim.subject, "subject");
    let lastRelease = 0;
    for (const [i, revision] of claim.revisions.entries()) {
      const ref = claim.id + "@" + (i + 1);
      fields(revision, ["revision", "kind", "value", "attribution", "editor", "date", "reason", "evidence"],
        ["release"]);
      assert.equal(revision.revision, i + 1, "Revision gap " + ref);
      assert(!i || revision.date >= claim.revisions[i - 1].date, "Backdated revision " + ref);
      if (revision.release !== undefined) {
        assert(revision.release >= lastRelease, "Earlier release " + ref);
        lastRelease = revision.release;
      }
      assert(["reported", "interpretation", "uncertain"].includes(revision.kind), "Invalid kind " + ref);
      const seen = new Set();
      for (const link of revision.evidence) {
        fields(link, ["citation", "role", "basis"]);
        const cite = lookup(citations, link.citation, "citation");
        assert.equal(cite.site, site, "Wrong site " + ref);
        assert(!seen.has(cite.id), "Duplicate evidence " + ref);
        seen.add(cite.id);
        assert(["supports", "challenges", "compares", "mentions"].includes(link.role), "Invalid role " + ref);
        assert(!indirect.has(cite.id) || link.role === "mentions", "Indirect evidence " + ref);
      }
      assert(revision.evidence.some(link => link.role === "supports"), "Missing support " + ref);
      versions.set(ref, {claim, site, revision, current:i === claim.revisions.length - 1});
    }
  }
  return versions;
}

function validateRelations(relations, versions) {
  const pairs = new Set(), active = [];
  for (const row of relations.values()) {
    fields(row, ["id", "left", "right", "kind", "reason"]);
    const left = lookup(versions, row.left, "revision"), right = lookup(versions, row.right, "revision");
    assert(["alternative", "contradiction"].includes(row.kind), "Invalid relation " + row.id);
    assert(left.claim !== right.claim, "Use revisions for changes within a claim");
    for (const k of ["subject", "predicate", "scope"])
      assert.equal(left.claim[k], right.claim[k], "Different " + k + " in " + row.id);
    assert.notEqual(left.revision.value, right.revision.value, "Identical values " + row.id);
    const pair = [row.left, row.right].sort().join("/");
    assert(!pairs.has(pair), "Duplicate relation " + row.id);
    pairs.add(pair);
    if (left.current && right.current) active.push(row);
  }
  return active;
}

// Input is a validated catalogue for a single region. Legacy notes are
// intentionally separate: an article on a card does not locate a sentence.
function trace(catalogue, journal, previous) {
  assert.equal(catalogue.schema, 1, "Unknown catalogue schema");
  const maps = index(journal, catalogue.region);
  if (previous !== undefined) checkHistory(previous, maps, catalogue.region);
  const {indirect, sources} = validateCitations(catalogue, maps);
  const versions = validateClaims(maps, indirect);
  const active = validateRelations(maps.relations, versions);
  const rows = [], used = new Set();
  for (const [ref, {claim, site, revision, current}] of versions) {
    const evidence = revision.evidence.map(({citation, ...link}) => {
      const cite = maps.citations.get(citation);
      used.add(citation);
      const {work, href} = sources.get(cite.source);
      return {...link, ...cite, work, href};
    });
    rows.push({ref, site, subject:claim.subject, predicate:claim.predicate, scope:claim.scope,
      current, ...revision, evidence,
      supportOrigins:[...new Set(evidence.filter(e => e.role === "supports").map(e => e.origin))]});
  }
  for (const id of maps.citations.keys()) assert(used.has(id), "Unused citation " + id);
  const bySource = new Map();
  for (const row of rows) {
    for (const source of new Set(row.evidence.map(c => c.source))) {
      if (!bySource.has(source)) bySource.set(source, []);
      bySource.get(source).push(row);
    }
  }
  const rowsByRef = new Map(rows.map(row => [row.ref, row]));
  return {region:catalogue.region, rows, active, relations:journal.relations,
    subjects:journal.subjects, origins:journal.origins,
    source(key) {
      lookup(sources, key, "source");
      return bySource.get(key) ?? [];
    },
    history:id => lookup(maps.claims, id, "claim").revisions.map(r => rowsByRef.get(id + "@" + r.revision))};
}

module.exports = {trace};
