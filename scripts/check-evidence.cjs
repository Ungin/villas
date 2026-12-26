"use strict";

const assert = require("node:assert/strict");
const {execFileSync, spawnSync} = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const {project, readFile} = require("./atlas-adapters.cjs");
const {trace} = require("../engine/evidence.cjs");
const profiles = require("../regions/profiles.json");
const root = path.resolve(__dirname, "..");
const journalPath = region => "research/" + region + "/evidence.json";

function currentJournal(region) {
  const file = journalPath(region);
  return fs.existsSync(path.join(root, file)) ? JSON.parse(readFile(file)) : undefined;
}

function gitBase() {
  const options = {cwd:root, encoding:"utf8", maxBuffer:16*1024*1024};
  const result = spawnSync("git", ["rev-parse", "--verify", "origin/main"], options);
  if (result.status !== 0) {
    assert(process.env.GITHUB_EVENT_NAME !== "pull_request", "Missing origin/main on PR");
    console.warn("No origin/main. Current evidence only, history not compared.");
    return;
  }
  const sha = result.stdout.trim();
  const read = file => execFileSync("git", ["show", sha + ":" + file], options);
  const paths = execFileSync("git", ["ls-tree", "-r", "--name-only", sha, "--", "research"], options)
    .split("\n").filter(file => /^research\/[^/]+\/evidence\.json$/.test(file));
  for (const file of paths) assert(Object.hasOwn(profiles, file.split("/")[1]), "Lost profile for " + file);
  return {sha, read, has:region => paths.includes(journalPath(region))};
}

// Never infer a sentence's precise source location from a card-level link.
// These candidates are an editorial queue, separate from reviewed evidence.
function legacyNotes(catalogue) {
  const bySite = Map.groupBy(catalogue.citations, c => c.site);
  return catalogue.claims.map(({site, kind, sources, ...text}) => {
    const references = sources.map(source => {
      const candidates = (bySite.get(site) ?? []).filter(c => c.source === source);
      assert(candidates.length, "Uncited legacy note " + site);
      const indirect = candidates.every(c => c.mention);
      const located = candidates.length === 1 && Boolean(candidates[0].locator || candidates[0].pdfPage);
      return {source, indirect, located, candidates};
    });
    return {site, kind, text, references};
  });
}

function compareSources(before, after, journal) {
  const identities = data => new Map(data.records.map(r => [r.key, {
    work:r.work, resource:r.resource, doi:r.identifier?.value
  }]));
  const old = identities(before), now = identities(after);
  for (const key of new Set(journal.citations.map(c => c.source))) {
    assert(old.has(key), "Missing historical source " + key);
    assert.deepStrictEqual(now.get(key), old.get(key), "Historical source changed " + key);
  }
}

function inspect(catalogue, journal, prior) {
  const {region, sites, citations} = catalogue;
  if (prior) {
    assert(journal, "Removed evidence journal " + region);
    compareSources(prior.catalogue, catalogue, prior.journal);
  }
  const ledger = journal === undefined ?
    {region, schema:1, origins:[], subjects:[], citations:[], claims:[], relations:[]} : journal;
  const graph = trace(catalogue, ledger, prior?.journal);
  const legacy = legacyNotes(catalogue);
  const links = legacy.flatMap(note => note.references);
  const current = graph.rows.filter(row => row.current);
  const summary = {region, catalogue:{records:sites.length, citations:citations.length},
    legacy:{notes:legacy.length, links:links.length,
      indirect:links.filter(link => link.indirect).length,
      ambiguous:links.filter(link => link.candidates.length > 1).length,
      withoutLocator:links.filter(link => !link.located && link.candidates.length === 1).length},
    reviewed:{sites:new Set(current.map(r => r.site)).size, claims:current.length,
      revisions:graph.rows.length, citations:ledger.citations.length,
      sources:new Set(ledger.citations.map(c => c.source)).size,
      origins:new Set(ledger.citations.map(c => c.origin)).size,
      alternatives:graph.active.filter(r => r.kind === "alternative").length,
      contradictions:graph.active.filter(r => r.kind === "contradiction").length}};
  return {summary, graph, legacy};
}

function report(region, base) {
  assert(Object.hasOwn(profiles, region), "Unknown region " + region);
  const prior = base?.has(region) ? {
    journal:JSON.parse(base.read(journalPath(region))), catalogue:project(region, base.read)
  } : undefined;
  return inspect(project(region), currentJournal(region), prior);
}

function select({summary, graph, legacy}, mode, id) {
  if (!mode) return summary;
  if (mode === "--legacy") return legacy;
  const rows = mode === "--claim" ? graph.history(id) : graph.source(id);
  const refs = new Set(rows.map(r => r.ref));
  const ids = new Set(rows.map(r => r.subject));
  const origins = new Set(rows.flatMap(r => r.evidence.map(e => e.origin)));
  return {region:graph.region, subjects:graph.subjects.filter(s => ids.has(s.id)),
    origins:graph.origins.filter(o => origins.has(o.id)), rows,
    relations:graph.relations.filter(r => refs.has(r.left) || refs.has(r.right))
      .map(r => ({...r, current:graph.active.includes(r)}))};
}

if (require.main === module) {
  const [region, mode, id, ...extra] = process.argv.slice(2);
  assert(!extra.length && ((!mode || mode === "--legacy") ? !id :
    ["--claim", "--source"].includes(mode) && id),
  "Usage: npm run check:evidence -- [region [--legacy | --source key | --claim id]]");
  const base = gitBase();
  for (const key of region ? [region] : Object.keys(profiles)) {
    const data = report(key, base);
    console.log(JSON.stringify(select(data, mode, id), null, mode ? 2 : undefined));
  }
}

module.exports = {inspect, report, select};
