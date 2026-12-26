"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const load = require("../research/israel/check-ui.cjs");
const {build} = require("../scripts/site-inputs.cjs");
const {from} = require("../scripts/build-site.cjs");
const {project} = require("../scripts/atlas-adapters.cjs");
const {subjects} = require("../engine");
const {files} = build("bodrum",from(path.resolve(__dirname,"..")));
const read = file => files.get(file).toString("utf8");
const settle = () => new Promise(resolve => setImmediate(resolve));

test("Ibreika: the excavation and two structures resolve to the evidence journal without extra pins", () => {
  const journal = require("../research/israel/evidence.json");
  const graph = subjects.graph(require("../research/israel/subjects.json"),project("israel").sites);
  graph.checkEvidence(journal);
  const [building,sector,site] = graph.ancestors("room:il:c3-northeast");
  assert.equal(building.card, "ibreika-villa");
  assert.equal(site.kind,"site");
  assert.equal(graph.related(sector.id,"investigates",true)[0].permit,"A-8215");
  assert.deepEqual(graph.related(sector.id,"partOf",true).map(x=>x.card),["ibreika-villa","ibreika-wine"]);
});

async function session(t, hash, width, lang, options={}) {
  const env=await load("bodrum.html","?lang="+lang+hash,width,{probe:true,...options});
  const {run,w,errors}=env;
  t.after(async()=>{await settle();w.close();assert.deepEqual(errors,[]);});
  assert.deepEqual(errors,[]);
  const map=run("map"), arch=run("BODRUM_ARCH");
  const paths=()=> {
    const drawings=[];
    map.eachLayer(l=>{if(l instanceof w.L.Polyline || l instanceof w.L.Circle) drawings.push(l);});
    return drawings;
  };
  const view=()=>[map.getCenter().lat,map.getCenter().lng,map.getZoom()];
  return {...env,map,arch,paths,view};
}

for (const [width,lang] of [[384,"ru"],[1280,"en"]]) {
  test("Halicarnassus compares exactly the same view and keeps filter choices at "+width,async t=>{
    const {w,run,one,all,map,arch,paths,view}=await session(t,"#hal-plan",width,lang,{read});
    assert.equal(arch.area,"hal");
    assert.equal(run("basemaps.current"),"sat");
    assert.equal(paths().length,8);
    assert.equal(paths().filter(p=>p instanceof w.L.Polygon).length,2);
    assert.match(one(".bd-method").textContent,/6–38/);
    const controls=()=>all(".bd-compare button");
    assert.equal(controls()[0].textContent,lang==="ru"?"Без схемы":"Map only");
    const move=[];
    map.setView(map.getCenter(),12,{animate:false});
    const initial=view();
    map.on("movestart zoomstart",e=>move.push(e.type));
    const range=one(".bd-opacity input");
    range.value=40;
    range.dispatchEvent(new w.Event("input"));
    assert.equal(paths()[1].options.opacity,.4);
    one('#bd-arch input[type="checkbox"]').click();
    assert.equal(paths().length,4);
    controls()[0].click();
    assert.equal(controls()[0].getAttribute("aria-pressed"),"true");
    assert.equal(paths().length,0);
    assert(range.disabled);
    w.VRNav.setLang(lang==="ru"?"en":"ru");
    await settle();
    assert.equal(paths().length,0);
    controls()[1].click();
    assert.equal(paths().length,4);
    assert.equal(paths()[1].options.opacity,.4);
    const era=()=>one(".bd-options select");
    const choose=async id=>{era().value=id;era().dispatchEvent(new w.Event("change"));await settle();};
    await choose("roman");
    assert.equal(paths().length,0);
    assert(!one(".bd-compare"));
    await choose("restore");
    assert.equal(paths().length,4);
    one("#search").value="zz-none";
    one("#search").dispatchEvent(new w.Event("input"));
    await settle();
    assert.equal(paths().length,0);
    one("#search").value="";
    one("#search").dispatchEvent(new w.Event("input"));
    await settle();
    assert.equal(paths().length,4);
    assert.deepEqual(view(),initial);
    assert.deepEqual(move,[]);
    const mark=paths()[1];
    mark.fire("click",{latlng:mark.getLatLngs()[0]});
    assert.equal(all(".leaflet-popup-content a").length,2);
    assert(one('.leaflet-popup-content a[href$="#page=3"] .bd-access-pdf'));
    assert.deepEqual(view(),initial);
    map.closePopup();
    one(".bd-start").click();
    run('select("hal-myndos",{pan:false})');
    await settle();
    assert.equal(w.location.hash,"#site=hal-myndos");
    map.closePopup();
    await settle();
    assert.equal(w.location.hash,"#hal-plan");
    one(".bd-start").click();
    one(".bd-exit").click();
    assert.equal(paths().length,0);
    assert.equal(arch.area,"");
    assert.equal(w.location.hash,"");
  });
}

test("Termera, independent drawing settings, previous map and share links",async t=>{
  const {w,run,one,all,arch,paths,view,map}=await session(t,"",384,"ru");
  all(".basemap-btn")[2].click();
  const initial=view(), base=run("basemaps.current");
  one(".bd-discover").click();
  assert.equal(w.location.hash,"#termera-west");
  assert.equal(paths().length,12);
  assert.deepEqual(paths().map(p=>p.getRadius()).sort((a,b)=>a-b),
    [55,55,55,55,100,100,100,100,100,200,200,200]);
  assert(paths().every(p=>!p.options.interactive));
  const oldLayers=paths();
  const first=view();
  one(".bd-compare button").click();
  assert.equal(paths().length,0);
  assert.deepEqual(view(),first);
  arch.open("hal");
  assert.equal(w.location.hash,"#hal-plan");
  assert.equal(paths().length,8);
  arch.open("south");
  assert.equal(paths().length,0);
  all(".bd-compare button")[1].click();
  assert.equal(paths().length,12);
  arch.open("pedasa");
  assert.equal(paths().length,0);
  arch.open("myndos");
  assert.equal(paths().length,0);
  arch.exit();
  assert.deepEqual(view(),initial);
  assert.equal(run("basemaps.current"),base);
  assert(oldLayers.every(row=>!map.hasLayer(row)));
});

test("previous Termera links, asynchronous tower selection and returning to a plan",{timeout:10000},async t=>{
  const {w,run,arch,paths,map}=await session(t,"#termera-valley",1280,"en");
  async function visit(hash) {
    if(w.location.hash===hash) return;
    const events=[new Promise(resolve=>w.addEventListener("hashchange",resolve,{once:true}))];
    // The towers link opens a marker on the next animation frame.
    if(hash==="#termera-towers") events.push(new Promise(resolve=>map.once("popupopen",resolve)));
    w.location.hash=hash;
    await Promise.all(events);
  }
  for (const hash of ["#termera-valley","#termera-necropolis","#termera-west","#termera-towers"]) {
    await visit(hash);
    assert.equal(arch.area,"south");
    assert.equal(paths().length,12);
    assert.equal(w.location.hash,hash);
  }
  assert.equal(run("state.selectedId"),"termera-watch");
  await visit("#hal-plan");
  assert.equal(arch.area,"hal");
  assert.equal(paths().length,8);
  assert.equal(w.location.hash,"#hal-plan");
});

test("a missing optional script leaves the regular atlas usable", async t=>{
  const {run,one,w}=await session(t,"#hal-plan",384,"ru",{omit:["engine/overlay.js"]});
  assert.equal(run("visibleSites().length"),52);
  assert(one(".bd-unavailable"));
  w.VRNav.setLang("en");
  assert.match(one(".bd-unavailable").textContent,/unavailable/);
  one("#search").value="Termera";
  one("#search").dispatchEvent(new w.Event("input"));
  assert(run("visibleSites().length")>0 && run("visibleSites().length")<52);
});
