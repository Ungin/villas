"use strict";

const {catalogue} = require("./catalogue.cjs");
const metadata = require("./metadata.cjs");
const access = require("./access.cjs");
const cache = require("./cache.cjs");

function group(rows, field) {
  const result = new Map();
  for (const row of rows) {
    const key = row[field];
    if (key == null) continue;
    if (!result.has(key)) result.set(key, []);
    result.get(key).push(row);
  }
  return result;
}

// Index one projection. Multiple matches are visible to the editor, never merged by guesswork.
function library(data) {
  const records = new Map(data.records.map(row => [row.key,row]));
  const resources = new Map(data.resources.map(file => [file.url,file]));
  const citations = group(data.citations, "site");
  const annotations = group(data.figures, "site");
  const illustrations = group(data.figures, "source");
  const citedBy = group(data.citations, "source");
  const byDoi = group(data.records.filter(r => r.identifier).map(r => ({
    doi:r.identifier.value, source:r.key, origin:r.identifier.origin
  })), "doi");
  function publication(key) {
    const record = records.get(key);
    if (!record) return null;
    const resource = resources.get(record.resource) ?? null;
    return {record, resource, fullText:resources.get(resource?.fullText) ?? null,
      citations:citedBy.get(key) ?? [], figures:illustrations.get(key) ?? []};
  }
  return {
    publication,
    doi: input => byDoi.get(metadata.normalizeDoi(input)) ?? [],
    resource: href => resources.get(metadata.documentUrl(href)) ?? null,
    site: id => ({figures:annotations.get(id) ?? [], references:(citations.get(id) ?? [])
      .map(citation => ({citation, publication:publication(citation.source)}))})
  };
}

module.exports = {catalogue, library, ...metadata, ...access, ...cache};
