"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const {timeline:{project,view,links}} = require("../index.cjs");

function sample() {
  return {region:"hill",version:4,target:"hill.html",languages:["ru","en"],lang:"ru",
    periods:[{id:"roman",start:12,end:390},{id:"late",start:310,end:500},{id:"undated"}],
    sites:[
      {id:"a",name:{ru:"А",en:"A"},mainPeriod:"roman",periods:["roman","late"]},
      {id:"b",name:{ru:"Б",en:"B"},mainPeriod:"roman",periods:["roman"]},
      {id:"c",name:{ru:"В",en:"C"},mainPeriod:"undated",periods:["undated"]}
    ]};
}

test("same keys in different regions never align years, texts, order or examples",()=>{
  const hill=sample(), coast=sample();
  coast.region="coast";
  coast.target="coast.html";
  coast.periods[0]={id:"roman",dateText:{ru:"I–III",en:"I–III"}};
  coast.periods.reverse();
  coast.sites.reverse();
  const a=project(hill), b=project(coast);
  assert.equal(view(a,coast),null);
  assert.equal(view(a,{...hill,region:"coast"}),null);
  assert.equal(view(b,hill),null);
  assert.equal(view(a,hill).rows[0].period.start,12);
  assert.equal(view(b,coast).rows[2].period.dateText.ru,"I–III");
  assert.equal(view(a,hill).rows[0].shown[0].id,"a");
  assert.equal(view(b,coast).rows[2].shown[0].id,"b");
  assert.equal(view(b,coast).rows[0].href,"coast.html?lang=ru&vr=4#period=undated");
});

test("all explicit layers count, primary examples are independent and may be empty",()=>{
  const cfg=sample();
  const before=structuredClone(cfg);
  const data=project({...cfg,picks:{roman:["b","a"],late:[],undated:["c"]}});
  const ru=view(data,cfg).rows;
  assert.deepEqual(ru.map(row=>row.total),[2,1,1]);
  assert.deepEqual(ru.map(row=>row.shown.map(s=>s.id)),[["b","a"],[],["c"]]);
  assert.deepEqual(view(data,{...cfg,lang:"en"}).rows[0].shown[0],
    {id:"b",name:"B",href:"hill.html?lang=en&vr=4#site=b"});
  const one=project({...cfg,limit:1});
  assert.equal(one.eras[0].total,2);
  assert.equal(one.eras[0].shown.length,1);
  assert.deepEqual(cfg,before);
  assert.equal(project({...cfg,sites:[]}).eras[0].total,0);
});

test("bad memberships and editorial mistakes fail before publication",()=>{
  for (const change of [
    cfg=>cfg.periods.push(cfg.periods[0]), cfg=>cfg.sites.push(cfg.sites[0]),
    cfg=>cfg.sites[0].periods.push("late"),cfg=>cfg.sites[0].periods.push("unknown"),
    cfg=>cfg.sites[0].mainPeriod="undated",cfg=>delete cfg.sites[0].name.en,
    cfg=>cfg.picks={roman:["a"]},
    cfg=>cfg.picks={roman:["b","b"],late:[],undated:["c"]},
    cfg=>cfg.picks={roman:["b"],late:["a"],undated:["c"]}
  ]) {
    const cfg=sample(); change(cfg);
    assert.throws(()=>project(cfg),TypeError);
  }
});

test("a compact index cannot be stale, incomplete, duplicated or silently mistranslated",()=>{
  const cfg=sample();
  for(const change of [i=>i.version++,i=>i.eras.reverse(),i=>i.eras.pop(),
    i=>i.eras[0].total=0,i=>i.eras[0].total=20,i=>i.eras[0].shown[0].id="c",
    i=>i.eras[0].shown[0].name.en="",i=>i.eras[1]=null,i=>i.eras[0].shown=[null]]) {
    const index=project(cfg); change(index);
    assert.equal(view(index,cfg),null);
  }
  assert.equal(view(undefined,cfg),null);
  assert.equal(view(project(cfg),{...cfg,lang:"de"}),null);
});

test("map URLs stay relative and preserve the selected language and release",()=>{
  const map=links("map.html","en",3);
  assert.equal(map.map,"map.html?lang=en&vr=3");
  assert.equal(map.period("late-antique"),map.map+"#period=late-antique");
  assert.throws(()=>map.site("a&q=b"));
  for (const path of ["https://example.org/a.html","//example.org","../sibling.html","a.html#x"]) {
    assert.throws(()=>links(path,"ru",3));
  }
});
