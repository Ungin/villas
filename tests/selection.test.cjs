"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("../research/israel/check-ui.cjs");

const cases=[
  ["bodrum","termera","geris-burgaztepe"],
  ["pontus","pantikapaion","nymphaion"],
  ["sites","nahal-mearot","shaar-hagolan"],
  ["villas","masada-northern-palace","herodium-upper-palace"]
];
for (const [page,a,b] of cases) {
  test(page+" · last choice, back, forward, close and exclusion",{timeout:15000},async t=>{
    const fragment=id=>"#"+(page==="villas"?"":"site=")+id;
    const {w,run,one,all,errors}=await load(page+".html","?lang=en"+fragment(a),390,{probe:true});
    t.after(()=>w.close());
    const {state,map,markers}=run("({state,map,markers})");
    function check(id) {
      assert.deepEqual(errors,[]);
      assert.equal(state.selectedId,id);
      assert.deepEqual(Object.keys(markers).filter(key=>markers[key].isPopupOpen()),id?[id]:[]);
      assert.deepEqual(all(".site-card.selected").map(el=>el.dataset.id),id?[id]:[]);
      if (id) assert.equal(w.location.hash,fragment(id));
      else assert(![fragment(a),fragment(b)].includes(w.location.hash));
    }
    async function history(action) {
      const event=new Promise(done=>w.addEventListener("popstate",done,{once:true}));
      w.history[action]();
      await event;
      await new Promise(done=>setImmediate(done));
    }
    check(a);
    const click=id=>one('.site-card[data-id="'+id+'"]').click();
    click(b);
    check(b);
    await history("back"); check(a);
    await history("forward"); check(b);
    map.closePopup();
    check(null);
    click(a);
    run('select("'+b+'",{pan:false})');
    check(b);
    const search=one("#search");
    search.value="no-match-zz8412";
    search.dispatchEvent(new w.Event("input"));
    check(null);
    search.value="";
    search.dispatchEvent(new w.Event("input"));
    map.fire("moveend");
    check(null);
  });
}

test("Bodrum · forward from a plan preserves its nested card",{timeout:10000},async t=>{
  const {w,run,errors}=await load("bodrum.html","?lang=ru#hal-plan",1280,{probe:true});
  t.after(()=>w.close());
  async function travel(action,expected,id) {
    const event=new Promise(done=>w.addEventListener("hashchange",done,{once:true}));
    w.history[action]();
    await event;
    assert.equal(w.location.hash,expected);
    assert.equal(run("BODRUM_ARCH.area"),"hal");
    assert.equal(run("state.selectedId"),id);
    assert.deepEqual(errors,[]);
  }
  run('select("hal-myndos",{pan:false})');
  await travel("back","#hal-plan",null);
  await travel("forward","#site=hal-myndos","hal-myndos");
  run("map.closePopup()");
  await new Promise(done=>setImmediate(done));
  assert.equal(w.location.hash,"#hal-plan");
});

for (const [page,a,b] of cases.slice(0,2)) {
  test(page+" · marker choice survives every old navigation deadline",async t=>{
    const {w,run,errors}=await load(page+".html","?lang=ru#site="+a,1280,{probe:true});
    t.after(()=>w.close());
    const {markers,map,state}=run("({markers,map,state})");
    const marker=markers[b];
    marker.fire("click",{latlng:marker.getLatLng()});
    map.fire("moveend");
    await new Promise(resolve=>setTimeout(resolve,1350));
    assert.equal(state.selectedId,b);
    assert(marker.isPopupOpen());
    assert.equal(w.location.hash,"#site="+b);
    assert.deepEqual(errors,[]);
  });
}
