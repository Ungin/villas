"use strict";
// Check live HTTP responses first. Replay ONLY matching bytes over loopback
// for the Leaflet journeys. This never starts a browser or runs arbitrary remote code.
const assert = require("node:assert/strict");
const {bundle,mime} = require("./hayapo.cjs");
const {journey} = require("./journeys.cjs");

async function validate(preview, get=fetch) {
  const {settings,files,manifest,delivery} = bundle(preview);
  const root = "https://"+(settings.preview || settings.host);
  const received = new Map();
  async function request(path,options={}) {
    const url = new URL(path,root);
    for (let n=0;n<3;n++) {
      try {
        const response = await get(url,{redirect:"manual",signal:AbortSignal.timeout(20000),...options});
        if (response.status<500 || n===2) return response;
        await response.body?.cancel();
      } catch (error) { if (n===2) throw error; }
      await new Promise(ok=>setTimeout(ok,500*(n+1)));
    }
  }
  const work = [...files];
  const check = async () => {
    while (work.length) {
      const [file,expected] = work.shift();
      const match = file.match(/^localized\/([^/]+)\/(.+)$/);
      const name = match ? match[2] : file;
      const path = (name==="index.html" ? "/" : "/"+name) + (match ? "?lang="+match[1] :
        /\.(js|css)$/.test(file) ? "?v="+manifest.version : "");
      const result = await request(path);
      assert.equal(result.status,200,path);
      assert.equal(result.headers.get("x-hayapo-release"),String(manifest.version),path);
      const type = result.headers.get("content-type")?.split(";")[0];
      assert.equal(type,mime(file).split(";")[0],path);
      if (name.endsWith(".html"))
        assert.equal(result.headers.get("content-language"),match?.[1] ?? settings.primary,path);
      const cache = result.headers.get("cache-control");
      if (preview || name==="release.json") assert.match(cache,/no-store/,path);
      else if (name.endsWith(".html")) assert.match(cache,/no-cache/,path);
      else if (/\.(js|css)$/.test(name)) assert.match(cache,/immutable/,path);
      if (preview) assert.match(result.headers.get("x-robots-tag"),/noindex/,path);
      else assert(!result.headers.get("x-robots-tag"),path);
      const bytes = Buffer.from(await result.arrayBuffer());
      assert(bytes.equals(expected),"Content differs: "+path);
      received.set(file,bytes);
    }
  };
  await Promise.all(Array.from({length:6},check));
  assert.equal(received.size,files.size);
  for (const path of ["/bodrum.html","/pontus.html","/localized/en/index.html","/regions/profiles.json"]) {
    assert.equal((await request(path)).status,404,path);
  }
  const query = "?lang=en&area=sharon&q=A-8215";
  for (const [from,to,status] of [["/index.html","/",308],["/latest/","/",302]]) {
    const result = await request(from+query);
    assert.equal(result.status,status,from);
    assert.equal(result.headers.get("location"),root+to+query+(status===302?"&vr=latest":""),from);
  }
  if (!preview) {
    const path = "/sites.html"+query;
    const www = await request("https://www."+settings.host+path);
    assert.equal(www.status,308);
    assert.equal(www.headers.get("location"),root+path);
    const http = await request("http://"+settings.host+path);
    assert([301,308].includes(http.status));
    assert.equal(http.headers.get("location"),root+path);
  }
  const etag = (await request("/release.json")).headers.get("etag");
  assert(etag,"Missing release ETag");
  for (const [value,status] of [['"previous-release"',200],[etag,304]]) {
    const reply = await request("/release.json",{headers:{"If-None-Match":value}});
    assert.equal(reply.status,status,"ETag "+value);
  }
  return {root,manifest,delivery,received};
}
// Replay the Hebrew edition from exactly the same verified bytes as the other languages.
// The abbreviated card has a distinct editorial contract, including full-language switches.
async function hebrewJourney(files,width){
  const {serve,prepare,resources}=require("./journeys.cjs");
  const {JSDOM,VirtualConsole}=require("jsdom");
  const host=await serve(files),errors=[],visited=new Set(),results=[];
  let dom,d;
  const one=selector=>{const el=d.querySelector(selector);assert(el,selector);return el};
  const count=selector=>d.querySelectorAll(selector).length;
  const click=selector=>one(selector).click();
  const pause=()=>new Promise(ok=>setTimeout(ok,70));
  async function open(path){
    const url=new URL(path,host.origin);
    assert.equal(url.origin,host.origin);
    assert.equal(url.searchParams.get("lang"),"he",url.href);
    dom?.window.close();
    const vc=new VirtualConsole().on("jsdomError",e=>errors.push(e.message));
    dom=await JSDOM.fromURL(url.href,{runScripts:"dangerously",pretendToBeVisual:true,virtualConsole:vc,
      resources:resources(host,files,errors,width),beforeParse:w=>prepare(w,host,width)});
    const w=dom.window;
    d=w.document;
    if(d.readyState!=="complete")await new Promise((ok,fail)=>{
      const timer=setTimeout(()=>fail(Error("load "+path)),10000);
      w.addEventListener("load",()=>{clearTimeout(timer);ok()},{once:true});
    });
    await pause();
    assert.deepEqual(errors,[]);
    assert.equal(d.documentElement.dir,"rtl");
    assert.equal(d.documentElement.lang,"he");
    assert.equal(one('meta[property="og:locale"]').content,"he_IL");
    assert.doesNotMatch(d.body.textContent,/undefined|\[object Object\]/);
    visited.add(url.pathname.slice(1,-5));
    results.push(url.pathname);
  }
  try {
    await open("/index.html?lang=he");
    assert.match(one("h1").textContent,/ישראל/);
    const cities=[".akko-entry",".beersheba-entry"].map(s=>one(s).href);
    click("#atlas-filter");
    for(const [key,value] of [["access","visit"],["type","mosaic"],["level","local"]])
      click(`[data-filter="${key}"] [data-value="${value}"]`);
    await open(one("#show-results").href);
    assert.equal(count(".site-card"),9);
    one('[data-id="netanya-mosaic"]');
    await open("/sites.html?lang=he");
    assert.equal(count(".site-card"),162);
    async function search(q,n){
      const input=one("#search");
      input.value=q;
      input.dispatchEvent(new dom.window.Event("input",{bubbles:true}));
      await pause();
      assert.equal(count(".site-card"),n,q);
    }
    await search("נְתַנְיָה",9);
    await search("עכו",7);
    await search("A-821",0);
    await search("A-8215",9);
    click('.site-card[data-id="ibreika-villa"]');
    await pause();
    assert.match(one(".popup-title").textContent,/אבריכה/);
    const villa=one('.popup-body a[href*="villas.html"]').href;
    click('[data-il-panel="research"]');
    const research=one('[data-il-content="research"]:not([hidden])');
    assert.deepEqual([...research.querySelectorAll("a.il-pdf")].map(a=>a.hash),["#page=8","#page=31"]);
    assert.equal(count('.popup-body a[download$=".ris"]'),1);
    click('[data-il-content="research"] [data-full="en"]');
    await pause();
    assert.equal(d.documentElement.dir,"ltr");
    assert.deepEqual(errors,[]); assert.equal(count(".popup-title"),1,dom.window.location.href+" "+one("#search").value);
    assert.equal(count(".il-plan circle"),7);
    click('.lang-btn[data-lang="he"]');
    await pause();
    assert.equal(one("#search").value,"A-8215");
    assert.match(one(".popup-title").textContent,/אבריכה/);
    assert.equal(d.documentElement.dir,"rtl");
    await open(villa);
    assert.equal(count(".site-card"),42);
    assert.match(one(".popup-title").textContent,/אבריכה/);
    await open("/timeline.html?lang=he");
    assert.equal(count(".tl-period"),14);
    assert.equal(count(".tl-he"),0);
    assert.match(one("#tl-stream").textContent,/1000/);
    for(const [i,href] of cities.entries()){
      await open(href);
      assert.equal(count(".ak-record"),7);
      assert.equal(count(".ak-paper"),[14,13][i]);
      assert.match(one("#ak-ris").href,/^data:/);
      click(".ak-record summary");
      click(".ak-record[open] a.ak-cite");
      assert.match(dom.window.location.hash,/^#ref-/);
      click("#ak-return");
      click('.ak-record[open] [data-full="ru"]');
      assert.equal(d.documentElement.lang,"ru");
      one(".ak-record[open] .ak-claim");
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(host.missed,[]);
    return {results,visited:[...visited]};
  } finally {dom?.window.close();host.close()}
}

async function verify(preview) {
  const {root,manifest,delivery,received} = await validate(preview);
  console.log(JSON.stringify({root,manifest,delivery,files:received.size,etag:[200,304]}));
  for (const lang of manifest.activeLocales) {
    const files = new Map(received);
    for (const [name,bytes] of received) {
      const prefix = "localized/"+lang+"/";
      if (name.startsWith(prefix)) files.set(name.slice(prefix.length),bytes);
    }
    for (const width of [390,1280]) {
      const report = lang==="he" ? await hebrewJourney(files,width) : await journey("israel",{lang,width,trace:false,site:{files,manifest}});
      console.log(JSON.stringify({lang,width,steps:report.results.length,visited:report.visited}));
    }
  }
}
if (require.main===module) {
  const env = process.argv[2] || "preview";
  assert(["preview","production"].includes(env));
  verify(env==="preview").catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports = {validate,verify,hebrewJourney};
