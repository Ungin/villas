"use strict";

const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");

const {documentUrl, normalizeDoi, doiMetadata, languages, describeResource, annotation} = require("./metadata.cjs");

function key(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
function unique(rows, get, label) {
  const map = new Map();
  for (const row of rows) {
    const id = get(row);
    assert(typeof id === "string" && id.trim() && !map.has(id), "Duplicate or missing " + label + ": " + id);
    map.set(id, row);
  }
  return map;
}

// Input is one region. Keys in each section are local to that namespace.
// Work identity requires an explicit editorial source key; an anonymous catalogue
// line can be reused verbatim but never determines equivalence of publications.
function catalogue({region, sites, records, citations, claims = [], files = [], links = [], reading = [], figures = []}) {
  assert(typeof region === "string" && /^[a-z][a-z0-9-]*$/.test(region), "Invalid region");
  const objects = unique(sites, id => id, "site");
  const sources = unique(records, r => r.key, "source");
  const resources = unique(files, f => documentUrl(f.url), "resource");
  const works = new Map(), dois = new Map();
  for (const [url, file] of resources) {
    assert.equal(file.url, url, "Resource includes a fragment");
    assert(["unknown","available","restricted","unavailable"].includes(file.availability), "Invalid availability");
    if (file.fullText) assert(resources.has(file.fullText), "Unknown full text");
  }
  function reference(href) {
    const url = documentUrl(href);
    if (url) assert(resources.has(url), "Unregistered resource " + url);
    return url;
  }
  for (const row of records) {
    reference(row.href);
    if (row.work == null) {
      assert(typeof row.ref === "string" && row.ref.trim(), "Missing original reference");
      continue;
    }
    assert(sources.get(row.work)?.work === row.work, "Unknown or chained work key " + row.work);
    if (!works.has(row.work)) works.set(row.work, {key:row.work, variants:[], sites:new Set()});
    works.get(row.work).variants.push(row.key);
    if (row.doi) {
      const doi = normalizeDoi(row.doi);
      assert(!dois.has(doi) || dois.get(doi) === row.work, "Conflicting DOI: " + doi);
      dois.set(doi, row.work);
    }
  }
  const cited = new Map();
  for (const {site, source, pdfPage} of citations) {
    assert(objects.has(site), "Unknown site " + site);
    assert(sources.has(source), "Unknown source " + source);
    if (pdfPage != null) assert(Number.isSafeInteger(pdfPage) && pdfPage > 0, "Invalid PDF page");
    if (!cited.has(site)) cited.set(site, new Set());
    cited.get(site).add(source);
    works.get(sources.get(source).work)?.sites.add(site);
  }
  for (const claim of claims) {
    assert(Array.isArray(claim.sources) && claim.sources.length &&
      claim.sources.every(k => cited.get(claim.site)?.has(k)), "Uncited claim at " + claim.site);
  }
  for (const link of links) {
    assert(objects.has(link.site), "Unknown link owner " + link.site);
    assert(reference(link.href), "Missing link URL");
  }
  for (const row of reading) assert(reference(row.href), "Missing reading URL");
  const annotations = figures.map(row => {
    const figure = annotation(row);
    if (figure.source) assert(sources.has(figure.source), "Unknown figure source");
    if (figure.site) assert(objects.has(figure.site), "Unknown figure site");
    if (figure.href) reference(figure.href);
    return figure;
  });
  return {schema:1, region, sites, works:[...works.values()].map(w => ({...w, sites:[...w.sites]})),
    records:records.map(row => ({...row, resource:documentUrl(row.href),
      languages:languages(row.languages), identifier:doiMetadata(row)})),
    resources:files.map(describeResource), citations, claims, links, reading, figures:annotations};
}

module.exports = {catalogue, documentUrl, key};
