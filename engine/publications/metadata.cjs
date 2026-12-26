"use strict";

const assert = require("node:assert/strict");

const {documentUrl, normalizeDoi, doiMetadata, languages, estimateSize, sizeInfo, formatSize, describeResource} = require("./runtime.js");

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
