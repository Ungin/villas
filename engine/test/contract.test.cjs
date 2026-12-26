"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const api = require("..");

// Reviewed 1.x baseline. Additions are allowed. Never regenerate on package updates.
const baseline = {
  publications: "catalogue documentUrl normalizeDoi doiMetadata languages estimateSize sizeInfo formatSize describeResource library bibliography registry sourceRow sourceFile references inlineRow keyed inline citationUrl doiUrl citationText ris risUrl annotation decide authorizedCopy openCache inspectPdf",
  localization: "languages missing compare active settings parse requireComplete selector",
  archaeology: "inspect",
  evidence: "trace",
  subjects: "graph",
  overlay: "register compare compile layer",
  card: "model escape heading description note period download",
  timeline: "project links view",
  map: "fragment search filters inPeriod groups selection markers syncMarkers esriLayers basemaps",
  site: "assemble verify"
};
test("1.x callable surface remains available through the package entry point",()=>{
  for (const [name,list] of Object.entries(baseline)) {
    for (const method of list.split(" "))
      assert.equal(typeof api[name][method],"function",name+"."+method);
  }
});

test("public subpaths resolve in an unpacked installation",()=>{
  const manifest = require("../package.json");
  for (const entry of [".","./publications","./publications/runtime","./localization","./archaeology",
    "./evidence","./subjects","./overlay","./card","./timeline","./map","./site"]) {
    const target = manifest.exports[entry];
    assert.equal(typeof target,"string",entry);
    assert(require("../"+target),entry);
  }
});
