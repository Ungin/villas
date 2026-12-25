"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const {execFileSync} = require("node:child_process");
const api = require("../engine/publications/index.cjs");
const {project} = require("../scripts/atlas-adapters.cjs");

function sandbox(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-cache-"));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  return dir;
}

// A single blank page. No publisher bytes or network required.
function blankPdf() {
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 20 20] /Resources << >> >>"];
  objects.forEach((value,i) => {
    offsets.push(String(pdf.length).padStart(10,"0"));
    pdf += (i+1) + " 0 obj\n" + value + "\nendobj\n";
  });
  const start = pdf.length;
  pdf += "xref\n0 4\n0000000000 65535 f \n";
  for (const offset of offsets) pdf += offset + " 00000 n \n";
  return Buffer.from(pdf + "trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n" + start + "\n%%EOF\n");
}
const bytes = blankPdf();
const info = api.inspectPdf(bytes);
const url = "https://example.invalid/blank.pdf";
const resource = {...info, url, availability:"available", checked:"2000-01-01", recheckBy:"2099-12-31",
  grant:{status:"verified", sha256:info.sha256, url, license:"fixture", attribution:"fixture",
    scopes:["private-research"], evidence:"https://example.invalid/terms", reviewer:"fixture",
    reviewed:"2000-01-01", validThrough:"2099-12-31"}};

test("private PDF cache survives reopening, validates reads and honors revocation", t => {
  const root = sandbox(t);
  const cache = api.openCache({root});
  assert.equal(cache.get(resource), null);
  assert.throws(() => cache.put({...resource, grant:null}, bytes), /rights/);
  assert.throws(() => api.inspectPdf(Buffer.from("html")), /header/);
  assert.throws(() => cache.put(resource, Buffer.from("other")), /content-mismatch/);
  assert.deepEqual(fs.readdirSync(root), []);
  cache.put(resource, bytes);
  cache.put(resource, bytes);
  const file = path.join(root, info.sha256 + ".pdf");
  assert.equal(fs.readdirSync(root).length, 1);
  assert.equal(fs.statSync(file).mode & 0o077, 0);
  assert.deepEqual(api.openCache({root}).get(resource).bytes, bytes);
  assert.throws(() => cache.get({...resource,grant:{...resource.grant,status:"revoked"}}), /rights/);
  assert.throws(() => cache.get({...resource,availability:"unavailable"}), /unavailable/);
  assert.throws(() => cache.get({...resource,grant:{...resource.grant,validThrough:"2000-01-01"}}), /grant-date/);
  const corrupt = Buffer.from(bytes);
  corrupt[12] ^= 1;
  fs.writeFileSync(file, corrupt);
  assert.throws(() => cache.get(resource), /content-mismatch/);
  assert.throws(() => cache.purge("../x"), /key/);
  assert.throws(() => api.openCache({root:__dirname}), /inside/);
  cache.purge(info.sha256);
  assert.equal(cache.get(resource), null);
});

test("CLI inspect, put, status and purge stay under a temporary home", t => {
  const home = sandbox(t);
  const file = path.join(home,"blank.pdf"), decision = path.join(home,"record.json");
  fs.writeFileSync(file,bytes);
  fs.writeFileSync(decision,JSON.stringify(resource));
  const cli = (...args) => JSON.parse(execFileSync(process.execPath,
    [path.join(__dirname,"../scripts/pdf-cache.cjs"),...args], {env:{...process.env,HOME:home}}));
  assert.deepEqual(cli("inspect",file), info);
  assert.equal(cli("status",decision).cached,false);
  assert.deepEqual(cli("put",decision,file),info);
  assert.equal(cli("status",decision).cached,true);
  cli("purge",info.sha256);
  assert.equal(cli("status",decision).cached,false);
});

test("language of the document is independent of interface translations", () => {
  const meta = api.describeResource({...resource,languages:["he","en-us"],title:{ru:"Пример"}});
  assert.deepEqual(meta.languages, ["he","en-US"]);
  assert.equal(meta.license, "fixture");
  assert.equal(meta.linkType,"pdf");
  assert.equal(meta.access,"available");
  assert.deepEqual(api.languages(null),[]);
  assert.throws(() => api.languages(["???"]));
  assert.equal(api.formatSize({}, "en"),null);
  const estimated = {estimate:api.estimateSize({sampleBytes:250000,samplePages:2,pages:10})};
  assert.throws(() => api.estimateSize({sampleBytes:1,samplePages:0,pages:1}));
  assert.match(api.formatSize(estimated,"en"), /^≈ 1.25 MB$/);
  assert.equal(api.formatSize({...estimated,bytes:2000000},"en"),"2 MB");
  assert.throws(() => api.sizeInfo({estimate:{bytes:12}}));
  assert.equal(api.decide({...resource,bytes:null,...estimated},
    {scope:"private-research",asOf:"2026-12-25"}).cache,false);
});

test("DOI provenance and figure associations survive JSON export", () => {
  const data = JSON.parse(JSON.stringify(project("israel")));
  const lib = api.library(data);
  assert.equal(lib.doi("doi:10.1371/JOURNAL.PONE.0267672")[0].origin,"text-candidate");
  assert.equal(lib.doi("https://doi.org/10.69704/jhaesi.116.2004.26161")[0].origin,"field");
  assert.equal(lib.publication("bsOger").figures.length,3);
  assert.equal(lib.publication("bsOger").figures[0].license,null);
  assert.equal(lib.site("apollonia-arsuf").figures[0].source,null);
  assert(lib.site("tel-ifshar").references.some(r => r.citation.pdfPage === 18));
  assert.equal(lib.publication("missing"),null);
  assert.throws(() => api.normalizeDoi("missing"));
});

test("PDF annotations require a page and valid normalized geometry", () => {
  const row = {source:"test",pdfPage:12,number:3,box:[0.2,0.1,0.3,0.4]};
  assert.deepEqual(api.annotation(row).box,row.box);
  for (const box of [[0,0,1.1,1],[0,0,0,0],[0,0,1],[0,NaN,1,1]])
    assert.throws(() => api.annotation({...row,box}));
  assert.throws(() => api.annotation({...row,pdfPage:null}));
  assert.throws(() => api.annotation({...row,source:"",site:"site"}));
});
