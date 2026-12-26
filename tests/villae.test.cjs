"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {setTimeout:delay} = require("node:timers/promises");
const {JSDOM,VirtualConsole} = require("jsdom");
const {bundle,config} = require("../scripts/villae.cjs");
const {validate} = require("../scripts/villae-check.cjs");
const {serve,prepare,resources} = require("../scripts/journeys.cjs");
const target = bundle(), {files,worker,counts} = target;
const regions = ["bodrum","pontus"];

test("Villae publishes exactly two catalogs, four atlas pages and a separate landing page",()=>{
  assert.deepEqual(counts,{bodrum:52,pontus:39});
  assert.equal(target.manifest.build,config.build);
  const pages = ["index.html",...regions.flatMap(id=>[id+".html",id+"-timeline.html"])];
  assert.deepEqual([...files.keys()].filter(k=>k.endsWith(".html")).sort(),[...pages,"checks/index.html"].sort());
  for (const [key,value] of files) {
    assert.doesNotMatch(key+"\n"+value,/hayapo|israel|израил|akko\.html|beersheba\.html|villas\.html|sites\.html/i,key);
    if (!key.endsWith(".html")) continue;
    const dom = new JSDOM(value.toString(),{url:config.origin+"/"+key});
    const d = dom.window.document;
    for (const el of d.querySelectorAll("a[href],script[src],link[href]")) {
      const url = new URL(el.href||el.src,d.URL);
      if (url.origin===config.origin) assert(files.has(url.pathname.slice(1)||"index.html"),url.href);
    }
    dom.window.close();
  }
  assert.equal(files.get("sitemap.xml").toString().match(/<loc>/g).length,pages.length);
});

test("Villae Worker checks allowed paths before redirecting and never falls back to another site",async()=>{
  const {default:app} = await import("data:text/javascript;base64,"+Buffer.from(worker).toString("base64"));
  const env = {ASSETS:{async fetch(request) {
    const path = new URL(request.url).pathname;
    const {hash} = target.upload[path];
    if (request.headers.get("If-None-Match") === '"'+hash+'"') return new Response(null,{status:304});
    return new Response(request.method==="HEAD" ? null : files.get(path.slice(1)),
      {headers:{"Content-Type":target.data.get(hash).type,"ETag":'"'+hash+'"'}});
  }}};
  const get = (url,options)=>app.fetch(new Request(url,options),env);
  const result = await validate(get);
  assert.equal(result.files.size,files.size);
  assert.equal((await get("https://other.example/")).status,404);
  assert.equal((await get(config.origin,{method:"POST"})).status,405);
  assert.equal((await get(config.origin,{method:"HEAD"})).status,200);
  assert.equal((await get(config.origin+"/nav.js?v=73")).headers.get("cache-control"),"no-cache");
});

test("Villae home, language, navigation and the two-region live check work on assembled bytes",async t=>{
  const host = await serve(files), errors = [];
  t.after(()=>host.close());
  async function open(path,width,inspect) {
    const vc = new VirtualConsole();
    vc.on("jsdomError",e=>errors.push(e.detail?.stack || e.message));
    const dom = await JSDOM.fromURL(host.origin+path,{pretendToBeVisual:true,runScripts:"dangerously",
      resources:resources(host,files,errors,width),virtualConsole:vc,beforeParse(w) {
        prepare(w,host,width);
        const timeout = w.setTimeout.bind(w);
        w.setTimeout = (fn,ms,...args)=>timeout(fn,ms===1650?50:ms,...args);
      }});
    const w = dom.window;
    try {
      if (w.document.readyState!=="complete") await new Promise(ok=>w.addEventListener("load",ok,{once:true}));
      await inspect(w.document);
      assert.deepEqual(errors,[]);
      assert.deepEqual(host.missed,[]);
    } finally { w.close(); }
  }
  await open("/?lang=en#site=old",390,d=>{
    assert.equal(d.documentElement.lang,"en");
    assert.equal(d.querySelector("h1").textContent,config.copy.title.en);
    assert.deepEqual([...d.querySelectorAll("article .stat b")].map(el=>el.textContent),["52","39"]);
    for (const lang of ["ru","en"]) {
      d.querySelector('[data-lang="'+lang+'"]').click();
      for (const a of d.querySelectorAll("article a")) {
        assert.equal(new URL(a.href).searchParams.get("lang"),lang);
        assert.equal(new URL(a.href).hash,"");
      }
    }
  });
  for (const id of regions) for (const suffix of ["","-timeline"])
    await open("/"+id+suffix+".html?lang=en",suffix?1280:390,d=>{
      for (const selector of [".region-btn",".nm-region"])
        assert.deepEqual([...d.querySelectorAll(selector)].map(b=>b.dataset.region),regions);
      assert.equal(new URL(d.querySelector(".nav-logo").href).pathname,"/index.html");
    });
  await open("/checks/index.html?run=all&lang=en",1280,async d=>{
    assert.deepEqual([...d.querySelectorAll("option")].map(el=>el.value),["all",...regions]);
    const deadline = Date.now()+60000;
    while (!["passed","failed"].includes(d.body.dataset.state) && Date.now()<deadline && !errors.length)
      await delay(35);
    assert.deepEqual(errors,[]);
    assert.equal(d.body.dataset.state,"passed",d.getElementById("action").textContent);
    assert.equal(d.querySelectorAll('[data-result="passed"]').length,22);
  });
});
