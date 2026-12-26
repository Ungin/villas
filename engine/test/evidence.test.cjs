"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {trace} = require("..").evidence;

function fixture() {
  const catalogue = {schema:1, region:"delta", sites:["east", "west"],
    records:[{key:"a", work:"a"}, {key:"b", work:"b"}, {key:"old", work:"a"}],
    citations:[
      {site:"east", source:"a", locator:"i", pdfPage:2},
      {site:"east", source:"a", locator:"ii", pdfPage:3},
      {site:"east", source:"b", mention:true},
      {site:"west", source:"a", locator:"i", pdfPage:2}
    ]};
  const cite = {site:"east", origin:"campaign", checkedOn:"2024-02-29", reading:"excerpt"};
  const revision = {revision:1, kind:"reported", value:3, attribution:"survey", editor:"team",
    date:"2025-01-05", reason:"first pass", evidence:[
      {citation:"plan", role:"supports", basis:"drawn outlines"},
      {citation:"note", role:"mentions", basis:"brief comparison"}
    ]};
  const claim = {id:"rooms", subject:"hall", predicate:"count", scope:"early", revisions:[revision]};
  const journal = {schema:1, region:"delta",
    origins:[{id:"campaign", description:"first season"}],
    subjects:[{id:"hall", site:"east", description:"exposed part"}],
    citations:[{...cite, id:"plan", source:"a", locator:"i", pdfPage:2, figure:"1a"},
      {...cite, id:"note", source:"b", section:"opening"}],
    claims:[claim], relations:[]};
  return {catalogue, journal, claim, revision, cite:journal.citations[0]};
}

function dispute() {
  const state = fixture();
  const {journal, claim, revision} = state;
  const other = {...structuredClone(claim), id:"second"};
  other.revisions[0].value = 4;
  journal.claims.push(other);
  const relation = {id:"dispute", left:"rooms@1", right:"second@1",
    kind:"contradiction", reason:"different counts for the same phase"};
  journal.relations.push(relation);
  revision.evidence.push({citation:"text", role:"challenges", basis:"different count in text"});
  journal.citations.push({...state.cite, id:"text", locator:"ii", pdfPage:3});
  return {...state, relation, other};
}

function revise(claim) {
  claim.revisions.push({...structuredClone(claim.revisions[0]), revision:2, value:4,
    date:"2025-01-06", reason:"reviewed boundaries"});
}

test("exact edition and locator pair, section refinements, reading and indirect roles", () => {
  for (const change of [{source:"old"}, {locator:"ii"}, {pdfPage:3}, {pdfPage:0}, {pdfPage:"2"},
    {pdfPage:1.5}, {reading:"skim"}, {checkedOn:"2025-02-29"}, {locater:"bad"}, {origin:"missing"},
    {site:"west"}]) {
    const {catalogue, journal, cite} = fixture();
    Object.assign(cite, change);
    assert.throws(() => trace(catalogue, journal));
  }
  const {catalogue, journal, revision} = fixture();
  revision.evidence[1].role = "supports";
  assert.throws(() => trace(catalogue, journal), /Indirect/);
  revision.evidence[1].role = "mentions";
  delete journal.citations[1].section;
  assert.throws(() => trace(catalogue, journal), /Missing locator/);
  journal.citations[1].table = "I";
  catalogue.citations.push({...catalogue.citations[0]});
  assert.throws(() => trace(catalogue, journal), /ambiguous/);
});

test("missing support, dangling references, empty reasons and duplicate IDs fail closed", () => {
  for (const change of [
    s => s.revision.evidence[0].role = "compares",
    s => s.revision.evidence[0].role = "guess",
    s => s.revision.evidence[0].basis = " ",
    s => s.revision.evidence[0].citation = "missing",
    s => s.revision.evidence.push(s.revision.evidence[0]),
    s => s.revision.kind = "certainty",
    s => s.revision.value = null,
    s => s.revision.reason = "",
    s => s.revision.editor = " ",
    s => s.claim.subject = "missing",
    s => s.claim.revisions = [],
    s => s.journal.subjects[0].id = "rooms",
    s => s.journal.subjects[0].site = "unknown",
    s => s.journal.citations.push({...s.cite, id:"orphan"}),
    s => s.journal.schema = 2,
    s => s.journal.region = "another"
  ]) {
    const state = fixture();
    change(state);
    assert.throws(() => trace(state.catalogue, state.journal));
  }
});

test("history is append-only, including past evidence, attribution and conflict reasons", () => {
  for (const change of [
    s => s.revision.attribution = "another",
    s => s.revision.evidence[0].basis = "rewritten",
    s => s.cite.figure = "2",
    s => s.journal.origins[0].description = "new season",
    s => s.journal.subjects[0].description = "nearby",
    s => s.relation.reason = "different",
    s => s.journal.relations.pop(),
    s => s.claim.revisions.pop()
  ]) {
    const state = dispute();
    revise(state.claim);
    const before = structuredClone(state.journal);
    change(state);
    assert.throws(() => trace(state.catalogue, state.journal, before), /history/);
  }
});

test("relations bind distinct claims on one subject, predicate and scope", () => {
  for (const change of [
    s => s.relation.left = "second@1",
    s => s.relation.left = "rooms@2",
    s => s.relation.kind = "certain",
    s => s.other.scope = "late",
    s => s.other.predicate = "floors",
    s => s.other.revisions[0].value = 3,
    s => s.journal.relations.push({...s.relation,id:"reverse",left:"second@1",right:"rooms@1"}),
    s => {s.journal.subjects.push({id:"other", site:"east", description:"other wing"}); s.other.subject = "other";}
  ]) {
    const state = dispute();
    change(state);
    assert.throws(() => trace(state.catalogue, state.journal));
  }
});

test("a correction keeps the earlier dispute discoverable without carrying it into a new revision", () => {
  const {catalogue, journal, claim} = dispute();
  const before = structuredClone(journal);
  const initial = trace(catalogue, journal);
  assert.equal(initial.active.length, 1);
  assert.deepEqual(initial.source("a").map(row => row.ref), ["rooms@1","second@1"]);
  assert.deepEqual(initial.source("old"), []);
  assert.throws(() => initial.history("missing"), /Unknown claim/);
  assert.deepEqual(journal, before);
  revise(claim);
  journal.claims.reverse();
  const result = trace(catalogue, journal, before);
  assert.deepEqual(result.history("rooms").map(r => [r.value,r.current]), [[3,false],[4,true]]);
  assert.deepEqual(result.active, []);
  assert.deepEqual(result.relations, before.relations);
  claim.revisions[1].revision = 3;
  assert.throws(() => trace(catalogue, journal), /gap/);
  claim.revisions[1].revision = 2;
  claim.revisions[1].date = "2024-12-01";
  assert.throws(() => trace(catalogue, journal), /Backdated/);
});
