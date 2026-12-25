// Exercise the delivered scripts together, including missing resources and session history.
// jsdom has no layout engine. These are behavioral tests, not visual or CWV measurements.
"use strict";
const assert = require("node:assert/strict");
const load = require("./check-ui.cjs");
async function scenario(page,params,fn,{width=384,lang="ru",...opts}={}){
  const ctx=await load(page+".html","?lang="+lang+params,width,{probe:true,storage:false,...opts});
  const {w,one,all,errors}=ctx;
  try{
    const ids=()=>all(".site-card").map(b=>b.dataset.id);
    const click=q=>{const el=one(q);assert(el,q);el.click()};
    const input=q=>{one("#search").value=q;one("#search").dispatchEvent(new w.Event("input"))};
    const move=dir=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error("No popstate after "+dir)),1500);
      w.addEventListener("popstate",()=>{clearTimeout(timer);w.setTimeout(resolve,0)},{once:true});
      w.history[dir]();
    });
    if(!opts.omit)assert.deepEqual(errors,[]);
    await fn({...ctx,ids,click,input,move});
    if(!opts.expectFailure)assert.deepEqual(errors,[]);
  }finally{w.close()}
}
const sites=(params,fn,opts)=>scenario("sites",params,fn,opts);
const at=url=>url.search+url.hash;
(async()=>{
  for(const [city,n] of [["akko",4],["beersheba",1]]){
    await sites("#"+city,({one,ids,click,w,input})=>{
      assert.equal(ids().length,7);
      assert.equal(one("#search").value,"");
      assert.equal(+one('.pf-row[data-id=roman] .pf-count').textContent,n);
      click("#pf-none");click(".pf-row[data-id=roman]");
      assert.equal(ids().length,n);
      assert.equal(new URL(w.location.href).searchParams.get("era"),"roman");
      click("#reset-atlas");assert.equal(ids().length,7);
      input("A-8215");assert.equal(ids().length,0);
      assert.match(one(".il-other").textContent,/9$/);
      click(".il-other");assert.equal(ids().length,9);
      assert.equal(one("#search").value,"A-8215");
      assert.equal(w.location.hash,"#q=A-8215");
    });
  }
  await sites("&area=sharon#sharon",({ids,click})=>{
    assert.equal(ids().length,102);
    click("#all-israel");assert.equal(ids().length,162);
  });
  await sites("#period=roman",({ids,click,w})=>{
    assert.equal(ids().length,79);click("#reset-atlas");
    assert.equal(ids().length,162);assert.equal(w.location.hash,"");
  });
  await sites("&access=visit&level=local&type=mosaic&order=alpha",async({w,d,one,ids,click})=>{
    const initial=ids();assert.equal(initial.length,9);
    click(".site-card");click(".leaflet-popup-close-button");
    assert.deepEqual(ids(),initial);assert.equal(d.activeElement,one(".site-card"));
    const result=at(w.location);
    await sites(result.slice("?lang=ru".length),next=>assert.deepEqual(next.ids(),initial),{width:1280});
    let saved;
    w.navigator.clipboard={writeText:async url=>{saved=url}};
    click(".site-card");click("#copy-results");
    assert.equal(at(new URL(saved)),result);
    assert(!new URL(saved).hash.includes("site="));
  },{width:1280});
  for(const width of [384,1280]){
    await sites("#netanya",async({w,d,one,ids,click,input,move,run})=>{
      const map=run("map");
      click("#sidebar-toggle");
      input("A-4093");assert.deepEqual(ids(),["kiryat-nordau"]);
      const start=at(w.location);
      const view=()=>[map.getZoom(),map.getCenter().lat,map.getCenter().lng];
      map.setView([32.31,34.84],15,{animate:false});
      const center=view();one("#site-list").scrollTop=23;
      click(".site-card");click("[data-il-panel=research]");
      const pane=()=>one(".il-scroll:not([hidden])");
      pane().scrollTop=104;
      if(width===384){
        click("[data-expand-card]");click("[data-expand-card]");
        assert.equal(pane().scrollTop,104);click("[data-expand-card]");
      }
      const first=at(w.location);
      click('[data-il-id="netanya-mosaic"]');
      const second=at(w.location);assert.match(second,/#site=netanya-mosaic$/);
      await move("back");assert.equal(at(w.location),first);
      assert.equal(pane().dataset.ilContent,"research");assert.equal(pane().scrollTop,104);
      assert.equal(one("#map").classList.contains("il-expanded"),width===384);
      await move("back");assert.equal(at(w.location),start);
      assert.deepEqual(view(),center);assert.equal(one("#site-list").scrollTop,23);
      assert.equal(one("#search").value,"A-4093");
      assert.equal(d.activeElement,one(".site-card"));
      await move("forward");assert.equal(at(w.location),first);
      await move("forward");assert.equal(at(w.location),second);
    },{width,lang:width===384?"ru":"en"});
  }
  await sites("",({w,run,one,input,click,ids,all})=>{
    const il=run("IL"), rows=run("ARCH_SITES");
    const dois=new Set(Object.values(il.sources)
      .map(s=>s.doi||s.citation?.match(/\b10\.\d{4,9}\/\S+/)?.[0])
      .filter(Boolean).map(s=>s.replace(/\.$/,"")));
    assert.equal(dois.size,32);
    const byQuery=q=>rows.filter(s=>il.matches(s,q)).map(s=>s.id);
    for(const doi of dois){
      const hits=byQuery(doi);assert(hits.length,doi);
      for(const prefix of ["https://doi.org/","doi: "])assert.deepEqual(byQuery(prefix+doi),hits);
    }
    const original=il.matches;
    let calls=0;
    il.matches=(...args)=>{calls++;return original(...args)};
    const cards=all(".site-card");
    for(const q of ["A","A-","A-8","A-82","A-821","A-8215"]){
      input(q);
      if(q==="A-")assert(all(".site-card").every((el,i)=>el===cards[i]));
      if(q==="A-82")assert(one("[data-permit]"));
    }
    assert.equal(ids().length,9);assert(calls<=972,calls);
    console.log(dois.size+" DOI pairs, "+calls+" match calls for A-8215");
    input("мозаики");assert.equal(ids().length,12);
    click("#suggest-topic button");assert.equal(ids().length,33);
    click("#reset-atlas");input("a & # / ? א");
    click("#copy-results");
    const copied=new URL(one("#copy-status input").value);
    assert(!copied.searchParams.has("q"));
    assert.equal(new URLSearchParams(copied.hash.slice(1)).get("q"),one("#search").value);
    click("#reset-atlas");
    const marker=one("path.leaflet-interactive[role=button]");
    assert(marker.getAttribute("aria-label"));
    marker.dispatchEvent(new w.KeyboardEvent("keydown",{key:"Enter",bubbles:true}));
    assert(one(".popup-title"));
  });
  await scenario("villas","&min=3&shapes=circle,square&wb=0",async({w,ids,click,one})=>{
    const initial=ids();assert(initial.length && initial.length<42);
    click(".site-card");click(".leaflet-popup-close-button");click("#copy-results");
    const url=new URL(one("#copy-status input").value);
    assert.equal(at(url),at(w.location));
    await scenario("villas",at(url).slice("?lang=en".length),ctx=>assert.deepEqual(ctx.ids(),initial),{lang:"en"});
  },{lang:"en"});
  for(const [page,total] of [["sites",162],["villas",42]]){
    await scenario(page,"",({d,one,ids,click,input})=>{
      assert(d.body.classList.contains("il-list-mode"));
      assert.equal(ids().length,total);
      input("Avdat");assert(ids().length && ids().length<total);
      click(".site-card");assert(one(".il-plain .popup-title"));
      click(".il-close");assert(!one(".il-plain"));
      click("#reset-atlas");assert.equal(ids().length,total);
    },{omit:["leaflet"],lang:"en"});
    await scenario(page,"",({d,one,ids})=>{
      assert(!d.body.classList.contains("atlas-ready"));assert(one("#load-status"));
      assert.equal(ids().length,0);
      assert.match(one("#load-status").textContent,/could not be loaded/);
    },{omit:["regions/israel/sharon.js"],expectFailure:true});
  }
  for(const page of ["sites","index","villas","timeline","akko","beersheba","bodrum","bodrum-timeline","pontus","pontus-timeline"]){
    await scenario(page,"",({w,d,one,all,click})=>{
      const tabs=all(".nav-tabs a"),menu=all("#nav-menu a[data-nav]");
      assert.deepEqual(menu.map(x=>x.href),tabs.map(x=>x.href));
      assert(menu.length>=2);
      click("#nav-burger");assert.equal(d.activeElement,menu[0]);
      click("#nm-about");assert.equal(d.activeElement,one("#about-close"));
      d.activeElement.dispatchEvent(new w.KeyboardEvent("keydown",{key:"Escape",bubbles:true}));
      assert.equal(d.activeElement,one("#nav-burger"));
      assert.equal(one("#nav-burger").getAttribute("aria-expanded"),"false");
    },{navigationOnly:true,lang:"en",width:320});
  }
  await scenario("timeline","",({one})=>assert.equal(one("#tl-stream").children.length,14),
    {omit:["regions/israel/sharon.js"]});
  await scenario("timeline","",({one})=>assert(!one("#tl-warning").hidden),
    {omit:["regions/israel/timeline-index.js"]});
  await scenario("index","",({one})=>assert(!one("#atlas-warning").hidden&&one("#atlas-filter").disabled),
    {omit:["regions/israel/home-index.js"]});
  console.log("Regional scope, results links, history, keyboard and offline fallbacks passed.");
})().catch(error=>{console.error(error);process.exitCode=1});
