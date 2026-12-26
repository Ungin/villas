"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {site} = require("..");
const make = home=>site.assemble({id:"demo",profile:{locales:{en:"ltr"}},version:8,home,
  pages:[home],assets:["map.js"],read:name=>"fixture "+name});
test("verify accepts both home forms and pins the complete delivered set",()=>{
  for (const name of ["index.html","view.html"]) {
    const {files,manifest}=make(name);
    assert.deepEqual(site.verify(files,manifest),manifest);
    const bad=f=>{const copy=new Map(files); f(copy);assert.throws(()=>site.verify(copy,manifest));};
    bad(f=>f.delete("map.js"));
    bad(f=>f.set("map.js",Buffer.from("changed")));
    bad(f=>f.set("index.html",Buffer.from("changed")));
    bad(f=>f.set("extra.js",Buffer.from("new")));
    bad(f=>f.set("release.json",Buffer.from(JSON.stringify({...manifest,other:1}))));
    for(const patch of [{scope:"other"},{version:42},{build:"bad"}])
      assert.throws(()=>site.verify(files,{...manifest,...patch}));
  }
});
