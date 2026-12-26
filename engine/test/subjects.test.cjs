"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {graph} = require("..").subjects;
const nodes = ["site","area","excavation","structure","room","find","repository"].map(kind => ({
  id:kind, kind, ...(["room","structure"].includes(kind) ? {card:"building"} : {})
}));
const links = [
  ["area","partOf","site"], ["structure","partOf","area"], ["room","partOf","structure"],
  ["excavation","investigates","area"], ["find","foundAt","room"], ["find","heldAt","repository"]
].map(([from,type,to])=>({from,type,to}));
const read = (extra = [], more = []) => graph({region:"test",nodes:nodes.concat(more),links:links.concat(extra)},["building"]);
test("a find's origin, its present repository and the digging campaign stay distinct", () => {
  const g = read();
  assert.equal(g.related("find","heldAt")[0].id,"repository");
  const [room] = g.related("find","foundAt");
  assert.deepEqual(g.ancestors(room.id).map(n => n.id),["structure","area","site"]);
  assert.equal(g.related("area","investigates",true)[0].id,"excavation");
  assert.equal(g.get("room").card,g.get("structure").card);
  assert.throws(()=>g.checkEvidence({region:"other",subjects:[]}), /region/);
  assert.throws(()=>g.checkEvidence({region:"test",subjects:[{id:"room",site:"other"}]}), /card/);
});
test("cycles, missing or duplicate IDs, invalid directions and ambiguous containment fail", () => {
  for (const link of [links[0],{from:"room",type:"partOf",to:"find"},
    {from:"area",type:"partOf",to:"unknown"},{from:"find",type:"heldAt",to:"room"},
    {from:"structure",type:"partOf",to:"site"},{from:"find",type:"constructor",to:"site"}])
    assert.throws(()=>read([link]));
  assert.throws(()=>read([],nodes),/duplicate/);
  assert.throws(()=>read([],[{id:"extra",kind:"room",card:"missing"}]),/card/);
  assert.throws(()=>read([{from:"x",type:"partOf",to:"y"},{from:"y",type:"partOf",to:"x"}],
    [{id:"x",kind:"area"},{id:"y",kind:"area"}]),/cycle/);
});
