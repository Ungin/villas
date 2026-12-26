"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const api = require("../publications/runtime.js");

test("one source shared by sites, one work with multiple variants, distinct PDF locators", () => {
  const sources = {
    paper:{url:"https://example.org/s",citation:"Reference",doi:"10.1000/ABC"},
    scan:{url:"https://example.org/s.pdf",access:"pdf",sizeBytes:1200000},
    guide:{url:"https://example.org/guide"}
  };
  const index = api.keyed(sources,[
    {id:"a",references:[["paper"],["scan","Fig. 1",5],["scan","Fig. 2",6],["guide"]]},
    {id:"b",references:[["paper"]],mentions:["paper"]}
  ],key=>key==="scan" ? "paper" : key);
  assert.equal(index.publication("paper").citations.length,2);
  assert.equal(index.site("b").references[0].citation.mention,true);
  assert.equal(index.site("a").references[1].citation.locator,"Fig. 1");
  assert.equal(index.publication("scan").resource.linkType,"pdf");
  assert.equal(index.publication("scan").resource.license,null);
  assert.equal(api.formatSize(index.publication("scan").resource,"en"),"1.2 MB");
  const rows = api.bibliography(index,"a");
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0].relatedUrls,[5,6].map(n=>sources.scan.url+"#page="+n));
  assert.deepEqual(api.bibliography(index,"b")[0].relatedUrls,[]);
  const ris=api.ris(rows);
  assert.equal(ris.match(/^L2  - /gm).length,2);
  assert.match(ris,/DO  - 10\.1000\/abc\r\n/);
  assert.doesNotMatch(ris,/^(?:SP|EP|LA|AU|TI)  - /m);
  assert.equal(api.citationText(rows[0]),"Reference https://doi.org/10.1000/abc");
});

test("unparsed lines, missing links, URL fragments and DOI candidates survive without guessing", () => {
  const ref="Citation 10.1000/x";
  const link="https://example.org/doc#p4";
  const index=api.inline([{id:"s",bibliography:[
    {ref,type:"primary"},{ref,type:"study",url:link},{ref,type:"primary"},
    {ref:"Second",type:"study",url:link}
  ]}]);
  assert.equal(index.site("s").references.length,4);
  assert.equal(index.doi("10.1000/x").length,2);
  const rows=api.bibliography(index,"s");
  assert.equal(rows.length,3);
  const ris=api.ris(rows);
  assert.match(ris,/^TY  - GEN\r\nN1  - Citation 10\.1000\/x\r\nER  - \r\n/);
  assert.equal(ris.match(/^UR  - https:\/\/example.org\/doc#p4/gm).length,2);
  assert.doesNotMatch(ris,/^DO  - /m);
  assert.equal(decodeURIComponent(api.risUrl(rows).split(",")[1]),ris);
  assert.throws(()=>api.ris([{ref,href:"javascript:void(0)"}]));
  assert.throws(()=>api.ris([{ref,relatedUrls:["file:///test"]}]));
  assert.throws(()=>api.ris([{}]));
  assert.throws(()=>api.citationUrl({href:link},0));
});

test("RIS preserves order, explicit languages, roles and pages. Text cannot inject tags", () => {
  const row={workTitle:"כותרת\r\nER  - x",category:"book",authors:["B, Z","A, Y"],
    pages:"4–10",languages:["he","en"],isbn:"fixture",journal:"Press"};
  const ris=api.ris([row]);
  assert.equal(ris,["TY  - BOOK","TI  - כותרת ER  - x","ED  - B, Z","ED  - A, Y","PB  - Press",
    "SN  - fixture","SP  - 4","EP  - 10","LA  - he","LA  - en","ER  - ",""].join("\r\n"));
  assert.match(api.ris([{...row,category:"archive"}]),/^TY  - RPRT\r\n.*\r\nAU  - B, Z/);
  assert.match(api.ris([{...row,category:"study"}]),/^JO  - Press$/m);
  assert.throws(()=>api.ris([{...row,languages:["???"]}]));
});
