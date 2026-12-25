"use strict";

const assert = require("node:assert/strict");

function documentUrl(href) {
  if (href == null) return null;
  assert(typeof href === "string" && href === href.trim(), "Invalid source URL");
  const url = new URL(href);
  assert(["http:", "https:"].includes(url.protocol) && !url.username && !url.password, "Invalid source URL");
  return href.split("#")[0];
}

function normalizeDoi(input) {
  if (input == null) return null;
  assert.equal(typeof input, "string");
  const normalized = input.trim().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i, "").toLowerCase();
  assert(/^10\.\d{4,9}\/\S+$/.test(normalized), "Invalid DOI");
  return normalized;
}

function doiMetadata(row) {
  if (row.doi != null) return {value:normalizeDoi(row.doi), origin:"field"};
  const match = (row.citation || row.ref || "").match(/\b10\.\d{4,9}\/[-._;()/:a-z0-9]+/i);
  if (match) return {value:normalizeDoi(match[0].replace(/\.$/,"")), origin:"text-candidate"};
  if (/^https?:\/\/(?:dx\.)?doi\.org\/10\.\d{4,9}\/[^?#]+/i.test(row.href))
    return {value:normalizeDoi(row.href.split(/[?#]/)[0]), origin:"link-candidate"};
  return null;
}

function languages(tags) {
  if (tags == null) return [];
  assert(Array.isArray(tags) && tags.every(tag => typeof tag === "string"), "Invalid publication languages");
  return Intl.getCanonicalLocales(tags);
}

// Approximation only for a known representative sample of the same edition.
function estimateSize({sampleBytes, samplePages, pages}) {
  assert([sampleBytes,samplePages,pages].every(n => Number.isSafeInteger(n) && n > 0) &&
    samplePages <= pages, "Invalid size sample");
  const bytes = Math.round(sampleBytes * (pages / samplePages));
  assert(Number.isSafeInteger(bytes), "Size outside safe range");
  return {bytes, basis:"page-sample", sampleBytes, samplePages, pages};
}

// A measured range or response header is never used to infer reuse permission.
function sizeInfo({bytes, estimate} = {}) {
  if (bytes != null) {
    assert(Number.isSafeInteger(bytes) && bytes > 0, "Invalid size");
    return {bytes, precision:"reported"};
  }
  if (estimate == null) return null;
  assert(Number.isSafeInteger(estimate.bytes) && estimate.bytes > 0 &&
    typeof estimate.basis === "string" && estimate.basis.trim(), "Estimate needs a basis");
  return {bytes:estimate.bytes, precision:"estimated", basis:estimate.basis};
}

function formatSize(file, locale) {
  const size = sizeInfo(file);
  if (!size) return null;
  const [unit, divisor] = size.bytes >= 1e6 ? ["megabyte", 1e6] :
    size.bytes >= 1e3 ? ["kilobyte", 1e3] : ["byte", 1];
  const label = new Intl.NumberFormat(locale, {
    style:"unit", unit, maximumFractionDigits:2
  }).format(size.bytes / divisor);
  return (size.precision === "estimated" ? "≈ " : "") + label;
}

function describeResource(file) {
  const access = file.availability === "restricted" ? "restricted" :
    file.availability === "unavailable" ? "unavailable" :
    file.accessHint === "account" ? "possible-login" :
    file.accessHint === "record" ? "catalogue" :
    file.availability === "available" ? "available" : "unknown";
  const linkType = file.kind === "pdf" ? "pdf" : file.kind === "image" ? "image" :
    /^(?:dx\.)?doi\.org$/i.test(new URL(file.url).hostname) ? "doi" :
    file.fullText ? "landing" : "web";
  return {...file, access, linkType, languages:languages(file.languages), size:sizeInfo(file),
    license:file.grant?.status === "verified" && file.grant.url === file.url &&
      file.sha256 && file.grant.sha256 === file.sha256 ? file.grant.license ?? null : null};
}

// Annotation coordinates are fractions of the unrotated page, from top left.
// A figure has its own rights evidence, never inherited from a parent article.
function annotation(row) {
  assert(row.site || row.source, "Missing figure owner");
  assert(row.href || (row.source && row.pdfPage), "Missing figure location");
  if (row.href) documentUrl(row.href);
  if (row.pdfPage != null) assert(Number.isSafeInteger(row.pdfPage) && row.pdfPage > 0, "Invalid figure page");
  if (row.box != null) {
    assert(row.source && row.pdfPage && Array.isArray(row.box) && row.box.length === 4 &&
      row.box.every(Number.isFinite), "Expected a PDF page and a normalized box");
    const [x,y,w,h] = row.box;
    assert(x >= 0 && y >= 0 && w > 0 && h > 0 && x+w <= 1 && y+h <= 1, "Figure outside page");
  }
  return {...row, source:row.source ?? null, site:row.site ?? null, license:row.license ?? null};
}

module.exports = {documentUrl, normalizeDoi, doiMetadata, languages, estimateSize, sizeInfo, formatSize, describeResource, annotation};
