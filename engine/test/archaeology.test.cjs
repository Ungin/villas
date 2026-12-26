"use strict";
const assert=require("node:assert/strict");
const test=require("node:test");
const {inspect}=require("..").archaeology;

const period={id:"a",start:-15,end:1000};
const row={id:"site",periods:["a"],main:"a",start:-5,end:1000};
const spec={periods:[period],lastYearCE:1000};

test("the local horizon is inclusive for periods and ancient dates, unrelated years are ignored",()=>{
  assert.deepEqual(inspect(spec,[{...row,publicationYear:2026}]).review,[]);
  for (const change of [{end:1001},{start:1001,end:null},{end:"1000"},{end:-6},{start:NaN}])
    assert.throws(()=>inspect(spec,[{...row,...change}]));
  assert.throws(()=>inspect({...spec,periods:[{...period,end:1001}]},[]),/exceeds 1000/);
  const later={periods:[{...period,end:1250}]};
  assert.equal(inspect(later,[{...row,end:1250}]).review.length,0);
  assert.equal(inspect(later,[{...row,end:1251}]).review[0].reason,"past-timeline");
});

test("period membership is explicit and unique, not inferred from a year or a title",()=>{
  const p={periods:[period,{id:"unspecified"}],exclusivePeriods:["unspecified"]};
  const unknown={id:"undated",periods:["unspecified"],main:"unspecified"};
  for(const change of [{main:null},{periods:[]},{periods:["a","a"]},
    {periods:["a","unspecified"]},{periods:["missing"],main:"missing"}])
    assert.throws(()=>inspect(p,[{...row,...change}]));
  assert.throws(()=>inspect({periods:[period,period]},[row]),/Duplicate/);
  assert.throws(()=>inspect(p,[row,row]),/Duplicate/);
  const before=structuredClone(unknown);
  const result=inspect(p,[row,unknown]);
  assert.deepEqual(result.unbounded,["unspecified"]);
  assert.deepEqual(result.counts,{a:1,unspecified:1});
  assert.deepEqual(unknown,before);
  assert.equal(inspect(p,[{...row,start:-20,end:-16}]).review[0].reason,"disjoint-period");
  assert.equal(inspect(p,[{...row,start:-20,end:-15}]).review.length,0);
  const text={mode:"text",periods:[]};
  assert.throws(()=>inspect(text,[row]));
  assert.equal(inspect(text,[{id:"x",label:"Late phase"}]).objects,1);
});

test("each classifier has its own vocabulary, cardinality and scale. Missing does not mean zero",()=>{
  const facets={topics:{values:["one","two"],multiple:true,required:true},
    importance:{range:[1,5]},access:{values:["known","unknown"]},panorama:{range:[0,10]}};
  const check=values=>inspect({...spec,facets},[{...row,values:{topics:["one"],...values}}]);
  assert.deepEqual(check({access:"unknown",panorama:0}).absent,
    {topics:0,importance:1,access:0,panorama:0});
  for(const values of [{topics:null},{topics:["one","one"]},{topics:["foo"]},{topics:"one"},
    {importance:0},{importance:1.2},{importance:6},{importance:"5"},{panorama:11},
    {access:"foo"},{other:4}]) assert.throws(()=>check(values));
});
