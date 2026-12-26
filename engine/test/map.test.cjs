"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {map} = require("..");

test("the index is per map and locale, not per filter or keystroke", () => {
  const rows = [{id:"a",name:{fr:"Port",ar:"ميناء"},periods:["a","b"]},
    {id:"b",name:{fr:"Cour",ar:"فناء"},periods:["b"]}];
  let reads = 0;
  const search = map.search(rows,{text:(s,lang) => { reads++; return s.name[lang]; }});
  assert.deepEqual(search(" port ","fr"),[rows[0]]);
  assert.deepEqual(search("PORT","fr"),[rows[0]]);
  assert.deepEqual(search("ou","fr"),[rows[1]]);
  assert.equal(reads,2);
  assert.deepEqual(search("ou","ar"),[]);
  assert.deepEqual(search("فناء","ar"),[rows[1]]);
  assert.equal(reads,4);
  assert.equal(search("  ","ar"),rows);
  const select = map.filters({eras:map.inPeriod, other:(row,s) => row.id !== s.hide});
  const state = {eras:new Set(["a"])};
  assert.deepEqual(select(rows,state),[rows[0]]);
  state.hide = "a";
  assert.deepEqual(select(rows,state),[]);
  assert.deepEqual(select(rows,state,"eras"),[rows[1]]);
  state.eras.clear();
  assert.deepEqual(select(rows,state,"other"),[]);
  const exact = map.search(rows,{matches:(row,q)=>row.id===q});
  assert.deepEqual(exact("B"),[rows[1]]);
  assert.throws(()=>map.search(rows,{}));
});

// Exhaustive v64 oracle. Compare order and centroids too, including tied pairs.
function reference(rows, radius) {
  const out = rows.map(site=>({...site.coords,sites:[site]}));
  for (;;) {
    let best = radius ** 2, a, b;
    for (let i=0; i<out.length; i++) for (let j=i+1; j<out.length; j++) {
      const d = (out[i].x-out[j].x)**2 + (out[i].y-out[j].y)**2;
      if (d < best) { best=d; a=i; b=j; }
    }
    if (a === undefined) return out;
    const first=out[a], second=out.splice(b,1)[0];
    const ratio=second.sites.length/(first.sites.length+second.sites.length);
    first.x+=(second.x-first.x)*ratio;
    first.y+=(second.y-first.y)*ratio;
    first.sites.push(...second.sites);
  }
}
test("spatial groups match exhaustive nearest-pair merges, ties and strict boundaries", () => {
  let seed = 159;
  const random = n => ((seed = (Math.imul(1664525,seed)+1013904223) >>> 0) % n);
  const fixtures = [[],[[0,0]],[[0,0],[2,0],[4,0],[0,2]],[[0,0],[0,0],[0,0],[-1,-1]]];
  for (let i=0;i<100;i++) fixtures.push(Array.from({length:random(45)},()=>[random(25)-12,random(23)-11]));
  for (const points of fixtures) {
    const rows = points.map(([x,y],id)=>({id,coords:{x,y}}));
    for (const r of [1,2,3.25,8,50]) assert.deepEqual(map.groups(rows,p=>p,r),reference(rows,r));
  }
  assert.throws(()=>map.groups([],p=>p,0));
  assert.throws(()=>map.groups([{coords:{}}],p=>p,1));
});

test("sparse rows are projected once and returned in catalogue order", () => {
  const rows = Array.from({length:10000},(_,id)=>({id,coords:{x:id*50,y:0}}));
  let count=0;
  const groups=map.groups(rows,p=>{count++;return p;},30);
  assert.equal(count,rows.length);
  assert.deepEqual(groups.flatMap(g=>g.sites),rows);
});

test("one popup binding, live content, close before removal, no redundant layer calls", () => {
  const rows = [{id:"constructor"},{id:"b"}], log=[], active=new Set();
  const create = site => ({
    id:site.id, handlers:{},
    on(event,fn) {this.handlers[event]=fn; log.push(event);},
    bindPopup(fn) {this.content=fn; log.push("bind");}
  });
  let label = "before";
  const options = {create, content:()=>label, before:id=>log.push("before "+id),
    opened:id=>log.push("open "+id), closed:id=>log.push("close "+id)};
  assert.throws(()=>map.markers([rows[0],rows[0]],options),/duplicate/);
  log.length=0;
  const markers=map.markers(rows,options);
  assert.deepEqual(log,["click","bind","popupopen","popupclose","click","bind","popupopen","popupclose"]);
  log.length=0;
  const layer = {hasLayer:m=>active.has(m),
    addLayer(m){log.push("add "+m.id);active.add(m);},
    removeLayer(m){log.push("remove "+m.id);active.delete(m);}};
  const update = visible=>map.syncMarkers({rows,markers,layer,visible,selectedId:"b",
    close:()=>markers.b.handlers.popupclose()});
  update(rows);
  update(rows);
  markers.b.handlers.click();
  markers.b.handlers.popupopen();
  label="after";
  assert.equal(markers.b.content(),"after");
  update([rows[0]]);
  update([]);
  assert.deepEqual(log,["add constructor","add b","before b","open b","close b","remove b","remove constructor"]);
});
