"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {selection} = require("..").map;

function fixture() {
  const state = {selectedId:null}, log = [];
  const control = selection({state, highlight:(id,on)=>log.push([id,on]),
    opened:id=>log.push(["open",id]), closed:id=>log.push(["close",id])});
  return {state,log,...control};
}
test("selection follows confirmed events and ignores late closes",()=>{
  const s=fixture();
  s.opened("a");
  s.opened("b");
  s.closed("a");
  assert.equal(s.state.selectedId,"b");
  s.closed("b");
  s.closed("b");
  assert.equal(s.state.selectedId,null);
  assert.deepEqual(s.log,[["a",true],["open","a"],["a",false],["b",true],
    ["open","b"],["b",false],["close","b"]]);
});
test("deferred opens are local, single use and superseded by newer user actions",()=>{
  const a=fixture(), b=fixture();
  let count=0;
  const late=a.defer(()=>a.opened("a")), other=b.defer(()=>count++);
  a.opened("b");
  late();
  assert.equal(a.state.selectedId,"b");
  for(const invalidate of [()=>a.closed("b"),a.cancel,()=>a.defer(()=>{})]){
    const stale=a.defer(()=>count++);
    invalidate();
    stale();
  }
  other();other();
  assert.equal(count,1);
});
