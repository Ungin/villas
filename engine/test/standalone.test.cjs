"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {site, publications, localization, version} = require("..");

const config = {id:"example", profile:{locales:{ar:"rtl",fr:"ltr"}}, version:7,
  home:"map.html", pages:["map.html"], assets:["view.js"], read:name => "fixture " + name};

test("new site, no regional files, deterministic release and preserved entry", () => {
  const {files, manifest} = site.assemble(config);
  assert.equal(manifest.engine,version);
  assert.equal(manifest.locales.ar,"rtl");
  assert.deepEqual(files.get("index.html"),files.get(config.home));
  assert.deepEqual(site.assemble(config).files, files);
  assert.notEqual(site.assemble({...config,read:()=>"changed"}).manifest.build,manifest.build);
  assert.deepEqual(localization.missing(config.profile,{fr:"Carte"}),["ar"]);
  assert.equal(publications.normalizeDoi("https://doi.org/10.1234/ABC"),"10.1234/abc");
  const data = publications.catalogue({region:config.id,sites:["a"],records:[],citations:[]});
  assert.deepEqual(publications.library(data).site("a").references,[]);
});

test("bad plans fail before any source is read", () => {
  let reads = 0;
  for (const override of [{id:"../x"},{version:0},{home:"missing.html"},{profile:{}},
    ...["../x.js","README.md",".private/x.js","/etc/passwd","cache/file.pdf",
      "release.json","view.js","data%2Fx.js","x\\a.js"].map(f=>({assets:["view.js",f]}))])
    assert.throws(() => site.assemble({...config,...override,read:()=>{reads++;}}));
  assert.equal(reads,0);
});
