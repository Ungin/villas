"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {report,adapters}=require("../scripts/check-archaeology.cjs");
const {readFile,load}=require("../scripts/atlas-adapters.cjs");
const profiles=require("../regions/profiles.json");

test("every live profile and map view has chronology and classification checks",()=>{
  assert.deepEqual(Object.keys(adapters).sort(),Object.keys(profiles).sort());
  for (const region of Object.keys(profiles)) {
    const data=load(region);
    const {views}=report(region);
    assert.equal(views.atlas.objects,(data.atlas ?? data.sites).length);
    assert.equal(views.atlas.objects>0,true);
    for (const p of data.periods)
      assert.equal(views.atlas.counts[p.id],(data.atlas ?? data.sites).filter(s=>s.periods.includes(p.id)).length);
  }
});

test("Israel is capped at 1000 inclusive. Labels on the scenic map remain textual",()=>{
  const {lastYearCE,views}=report("israel");
  assert.equal(lastYearCE,1000);
  assert.equal(views.villas.mode,"text");
  const {villas}=load("israel");
  assert.equal(views.villas.objects,villas.length);
  assert.equal(views.villas.absent.panorama,villas.filter(r=>r.view==null).length);
  assert.throws(()=>report("israel",name=>name==="periods.js" ?
    readFile(name)+'\nPERIODS[PERIODS.length-1].end=1001;' : readFile(name)),/exceeds 1000/);
});

test("Bodrum retains undated objects and rejects unregistered types",()=>{
  const {views}=report("bodrum");
  assert(views.atlas.unbounded.includes("undated"));
  assert.throws(()=>report("bodrum",name=>name==="regions/bodrum/region.js" ?
    readFile(name)+'\nATLAS.sites[0].type="invalid-fixture";' : readFile(name)),/invalid kind/);
});

test("a historical endpoint beyond the Pontic timeline is a review item, never a date correction",()=>{
  const data=load("pontus");
  const horizon=Math.max(...data.periods.map(p=>p.end));
  const {views}=report("pontus");
  const late=views.atlas.review.filter(x=>x.reason==="past-timeline");
  assert.deepEqual(late.map(x=>x.id),Array.from(data.sites)
    .filter(r=>r.abandoned>horizon || r.founded>horizon).map(r=>r.id));
  for(const item of late)
    assert.equal(item.end,data.sites.find(r=>r.id===item.id).abandoned);
});
