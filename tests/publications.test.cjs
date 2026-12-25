"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");
const {catalogue, documentUrl} = require("../engine/publications/catalogue.cjs");
const {decide, authorizedCopy} = require("../engine/publications/access.cjs");

// Synthetic payload, not a publication.
const bytes = Buffer.from("fixture");
const sha256 = createHash("sha256").update(bytes).digest("hex");
const url = "https://example.invalid/doc.pdf?edition=1";
const request = {scope:"private-research", asOf:"2026-12-25"};
const file = {url, kind:"pdf", availability:"available", bytes:bytes.length, sha256,
  checked:"2026-12-20", recheckBy:"2027-01-01",
  grant:{url, sha256, status:"verified", reviewer:"fixture", license:"test-only",
    evidence:"https://example.invalid/terms", attribution:"Fixture", scopes:[request.scope],
    reviewed:"2026-12-20", validThrough:"2026-12-25"}};

test("file-specific permission, byte identity, use and attribution travel together", () => {
  const copy = authorizedCopy(file, request, bytes);
  assert.equal(copy.attribution, "Fixture");
  assert.equal(copy.sha256, sha256);
  assert.deepEqual(copy.bytes, bytes);
  assert.notEqual(copy.bytes, bytes);
  assert.throws(() => authorizedCopy(file, request, Buffer.from("changed")), /content-mismatch/);
  assert.throws(() => authorizedCopy(file, request, Buffer.alloc(0)), /content-mismatch/);
  for (const scope of ["public-noncommercial","public-commercial"]) {
    assert.equal(decide(file, {...request,scope}).reason, "scope");
    const licensed = {...file, grant:{...file.grant,scopes:[scope]}};
    assert.equal(decide(licensed, {...request,scope}).cache, true);
    assert.equal(decide(licensed, request).cache, false);
  }
});

test("no implicit copying for missing, uncertain, inaccessible or expired resources", () => {
  const denied = [
    null, {}, {...file,url:"http://example.invalid"}, {...file,sha256:"bad"},
    {...file,kind:"link"}, {...file,bytes:0}, {...file,checked:"2027-01-01"},
    {...file,recheckBy:"2026-12-24"}, {...file,recheckBy:null},
    {...file,grant:null,rightsHint:{code:"journal"}},
    ...["unknown","unavailable","restricted"].map(availability => ({...file,availability})),
    ...[{status:"revoked"},{status:"unknown"},{reviewer:" "},{attribution:""},{evidence:null},
      {url:url + "2"},{sha256:"a".repeat(64)},{reviewed:"2027-01-01"},
      {validThrough:"2026-02-31"},{validThrough:"2026-12-24"}]
      .map(change => ({...file,grant:{...file.grant,...change}}))
  ];
  for (const resource of denied) {
    assert.equal(decide(resource, request).cache, false);
    assert.throws(() => authorizedCopy(resource, request, bytes));
  }
  for (const asOf of [undefined, "2026-12-26","2026-12-19","yesterday"])
    assert.equal(decide(file, {...request,asOf}).cache, false);
  assert.equal(decide(file).cache, false);
});

test("catalogue integrity, explicit variants and provenance of each claim", () => {
  const a = {key:"a",work:"a",href:url + "#page=1",doi:"10.1000/A"};
  const b = {key:"b",work:"a",href:url + "#page=2"};
  const input = {region:"test", sites:["x","y"], records:[a,b], files:[file],
    citations:[{site:"x",source:"a"},{site:"y",source:"b"}], claims:[{site:"x",sources:["a"]}]};
  const out = catalogue(input);
  assert.deepEqual(out.works, [{key:"a",variants:["a","b"],sites:["x","y"]}]);
  assert.equal(out.records[0].resource, url);
  assert.equal(out.records[1].href, b.href);
  assert.notEqual(documentUrl(url), documentUrl(url + "2"));
  assert.throws(() => documentUrl("javascript:alert(1)"));
  for (const edit of [
    {sites:["x","x"]}, {records:[a,a]}, {records:[a,{...b,work:"c"}]},
    {records:[a,{...b,work:"b",doi:"https://doi.org/10.1000/a"}]},
    {citations:[{site:"x",source:"missing"}]}, {citations:[{site:"z",source:"a"}]},
    {citations:[{site:"x",source:"a",pdfPage:-1}]}, {files:[]}, {files:[file,file]},
    {claims:[{site:"x",sources:["b"]}]}, {claims:[{site:"z",sources:[]}]}
  ]) assert.throws(() => catalogue({...input,...edit}));
});
