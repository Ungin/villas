"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {fragment} = require("../map.js");

test("catalogue links distinguish periods, bare IDs, site prefixes and region tokens", () => {
  assert.equal(fragment("#site=termera").site,"termera");
  assert.equal(fragment("#pantikapaion").site,"pantikapaion");
  assert.equal(fragment("#hal-plan").token,"hal-plan");
  assert.equal(fragment("#period%3Dclassical").period,"classical");
  assert.equal(fragment("#period=classical").site,null);
  assert.equal(fragment("#site=x",{acceptSitePrefix:false}).site,null);
  assert.equal(fragment("#x",{acceptSitePrefix:false}).site,"x");
  assert.equal(fragment("#site=").site,null);
  assert.equal(fragment("").site,null);
});

test("broken encoding never aborts the page and cannot invent parameters", () => {
  const options = {parameters:true};
  assert.deepEqual(fragment("#%E0%A4%A&q=A-8215",options),
    {token:"",site:null,period:null,params:"q=A-8215"});
  assert.equal(fragment("#site=x%26q=y",options).params,"");
  assert.equal(fragment("#site=x&q=y").site,"x&q=y");
  assert.equal(fragment("#site=x&q=y",options).site,"x");
  assert.equal(fragment("#period=a,b&q=x",options).period,"a,b");
  assert.equal(fragment("#%25E0",options).token,"%E0");
});
