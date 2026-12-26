"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {subjects,overlay} = require("..");
const sheet = {id:"map", source:"ref", locator:"Fig. 2", method:"grid", size:[500,600],
  digits:6, crs:"local", toWgs84:([e,n])=>[12+n/100000,13+e/100000], marks:[
    {xy:[10,10],en:[0,0]}, {xy:[210,20],en:[200,0]}, {xy:[0,110],en:[0,-100]}]};
const anchor = {...sheet, method:"anchor", northUp:true, anchor:{xy:[50,60],position:[12,13]},
  metresPerPixel:2, metresPerDegree:[100000,80000]};
const graph = subjects.graph({region:"demo",nodes:[{id:"s",kind:"structure",card:"site"}],links:[]},["site"]);
const sources = new Map([["ref",{url:"https://example.org/map",label:"Map"}]]);
const line = {id:"wall",subject:"s",sheet:"map",period:"one",shape:"line",
  paths:[[[10,10],[110,15]],[[10,10],[0,110]]]};
function build(s = sheet, f = line) {
  return overlay.compile({region:"demo",sheets:[s],features:[f]}, {graph,sources,periods:["one","two"]});
}

test("rotated grid keeps x/y, east/north and latitude/longitude separate", () => {
  const project = overlay.register(sheet);
  assert.deepEqual(project([105,65]),[11.9995,13.001]);
  assert.deepEqual(project([210,20]),[12,13.002]);
  const checks = [{id:"k",xy:[10,10],reference:[12,13.001]}];
  const [result] = overlay.compare(project,checks,(a,b)=>Math.abs(a[1]-b[1])*100000);
  assert.equal(Math.round(result.metres),100);
  assert.deepEqual(project([10,10]),[12,13]);
  assert.throws(()=>project([500,0]),/outside/);
  assert.throws(()=>project([NaN,1]),/outside/);
  for (const change of [{marks:sheet.marks.slice(1)}, {crs:""}, {digits:8}, {size:[-1,1]},
    {marks:[...sheet.marks.slice(0,2),sheet.marks[1]]},
    {marks:[...sheet.marks.slice(0,2),{xy:[0,110],en:[0,100]}]}])
    assert.throws(()=>overlay.register({...sheet,...change}));
  assert.throws(()=>build({...sheet,toWgs84:()=>[120,20]}),/WGS84/);
});

test("one anchor can only locate a zone, generalized centres cannot leak extra digits", () => {
  const zone = {id:"area",subject:"s",sheet:"map",period:"one",shape:"zone",radius:100};
  assert.deepEqual(build(anchor,{...zone,xy:[90,110]}).rows[0].centre,[11.999,13.001]);
  assert.throws(()=>build(anchor),/grid/);
  assert.throws(()=>overlay.register({...anchor,northUp:false}),/scale/);
  assert.throws(()=>build(anchor,{...zone,xy:[90,110],radius:0}),/radius/);
  const coarse = {...sheet,method:"generalized"};
  assert.throws(()=>build(coarse,{...zone,centre:[12.1234,13]}),/generalized/);
  assert.equal(build(coarse,{...zone,centre:[12.123,13]}).rows[0].radius,100);
  const unplaced = {...sheet,method:"unplaced"};
  assert.throws(()=>build(unplaced),/geometry/);
  const result = build(unplaced,{...zone,shape:"none",radius:undefined});
  assert.equal(result.rows[0].plan.project,null);
  assert.deepEqual(result.select({sites:new Set(["site"]),periods:new Set(["one"])}),[]);
});

test("sources, sites, periods and individual visibility constrain each feature", () => {
  const data = build();
  const show = {sites:new Set(["site"]),periods:new Set(["one"])};
  assert.equal(data.select(show)[0].paths.length,2);
  for (const change of [{sites:new Set()},{periods:new Set(["two"])},{hidden:new Set(["wall"])}])
    assert.deepEqual(data.select({...show,...change}),[]);
  for (const change of [{source:"missing"},{subject:"x"},{sheet:"x"},{period:"x"},{paths:[]},
    {shape:"polygon"},{paths:[[[10,10],[10,10]]]},
    {shape:"polygon",paths:[[[10,10],[110,15],[210,20]]]}])
    assert.throws(()=>build(sheet,{...line,...change}));
  assert.throws(()=>build({...sheet,locator:""}),/locator/);
  assert.throws(()=>build({...sheet,source:"x"}),/source/);
});

test("compare restores visibility and opacity, clear forgets the previous plan", () => {
  const shapes = [], group = {clearLayers(){shapes.length=0;}};
  const draw = (pts,style) => ({addTo(){shapes.push({pts,style});}});
  const layer = overlay.layer({polyline:draw},group);
  layer.update(build().rows);
  assert.equal(shapes.length,4);
  layer.setOpacity(40);
  layer.setEnabled(false);
  assert.equal(shapes.length,0);
  layer.setEnabled(true);
  assert.equal(shapes[1].style.opacity,.4);
  assert.throws(()=>layer.setOpacity(101));
  layer.setOpacity(0);
  assert.equal(shapes.length,0);
  layer.clear();
  layer.setOpacity(90);
  assert.equal(shapes.length,0);
});
