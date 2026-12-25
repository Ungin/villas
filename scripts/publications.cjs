"use strict";

const {project} = require("./atlas-adapters.cjs");
const profiles = require("../regions/profiles.json");
const {decide} = require("../engine/publications/access.cjs");

function summary(data, asOf) {
  const {region, records, works, citations, claims, resources, links, reading} = data;
  const byKey = new Map(records.map(row => [row.key, row]));
  const pdf = resources.filter(r => r.kind === "pdf");
  return {region, sourceEntries:records.length, explicitWorkKeys:works.length,
    unresolvedLines:records.filter(r => r.work == null).length,
    citations:citations.length, claims:claims.length, links:links.length, reading:reading.length,
    doiFields:records.filter(r => r.identifier?.origin === "field").length,
    doiCandidates:records.filter(r => r.identifier?.origin.endsWith("-candidate")).length,
    withDocumentLanguage:records.filter(r => r.languages.length).length,
    figures:data.figures.length, linkedToSource:data.figures.filter(f => f.source).length,
    withoutUrl:citations.filter(c => !byKey.get(c.source).href).length,
    registeredPdf:pdf.length, pdfHintsOnly:resources.filter(r => r.formatHint === "pdf" && r.kind !== "pdf").length,
    restricted:resources.filter(r => r.availability === "restricted").length,
    publicCommercialCopies:pdf.filter(r => decide(r, {scope:"public-commercial", asOf}).cache).length};
}

const [region, ...extra] = process.argv.slice(2);
if (extra.length || (region && !Object.hasOwn(profiles, region)))
  throw Error("Usage: node scripts/publications.cjs [" + Object.keys(profiles).join("|") + "]");
if (region) console.log(JSON.stringify(project(region), null, 2));
else {
  const asOf = new Date().toISOString().slice(0, 10);
  for (const name of Object.keys(profiles)) console.log(JSON.stringify(summary(project(name), asOf)));
}
