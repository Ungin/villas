"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const {once} = require("node:events");
const {JSDOM, ResourceLoader, VirtualConsole} = require("jsdom");
const {build} = require("./site-inputs.cjs");
const {from} = require("./build-site.cjs");
const {plan, regions} = require("../checks/routes.js");

const read = from(require("node:path").resolve(__dirname,".."));
const leaflet = fs.readFileSync(require.resolve("leaflet/dist/leaflet.js"));
const maps = {israel:["sites","villas"], bodrum:["bodrum"], pontus:["pontus"]};

// Serve only the assembled files. Each regional site has its own origin and no
// fallback to the repository, even if a new script requests a sibling's data.
async function serve(files) {
  const missed = [];
  const server = http.createServer((req,res) => {
    const name = new URL(req.url,"http://localhost").pathname.slice(1) || "index.html";
    const bytes = files.get(name);
    if (!bytes) {missed.push(name); res.writeHead(404).end(); return;}
    const type = {html:"text/html",js:"text/javascript",css:"text/css",json:"application/json"};
    res.writeHead(200,{"Content-Type":(type[name.split(".").pop()] || "application/octet-stream")+"; charset=utf-8"}).end(bytes);
  });
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  return {origin,missed,close(){server.close();server.closeAllConnections();}};
}

// Count calls at the module boundary in diagnostic runs only. Production
// smoke tests can run with trace=false against unmodified, verified bytes.
function instrument(code) {
  const match = /^const (Strata\w+) = /m.exec(code);
  assert(match,"Missing Strata export");
  const name = match[1];
  return Buffer.from(code.replace(match[0],"const original" + name + " = ") +
    "\nconst " + name + " = window.recordCalls('" + name + "',original" + name + ");\n");
}
function prepare(w,host,width) {
  // Only APIs that jsdom lacks. Leaflet, page scripts, data, event
  // handlers, card HTML and release checks are all real.
  w.SVGSVGElement.prototype.createSVGRect = () => ({});
  w.HTMLDialogElement.prototype.showModal ??= function(){this.open=true;};
  w.HTMLDialogElement.prototype.close ??= function(){this.open=false;};
  w.Element.prototype.scrollIntoView = () => {};
  for (const [key,value] of Object.entries({innerWidth:width,innerHeight:850}))
    Object.defineProperty(w,key,{value});
  Object.defineProperty(w.HTMLElement.prototype,"clientWidth",{get:()=>width});
  Object.defineProperty(w.HTMLElement.prototype,"clientHeight",{get:()=>740});
  w.matchMedia = q => ({matches:width<=parseInt(q.match(/(\d+)px/)?.[1]),addEventListener(){}});
  w.fetch = async raw => {
    const target = new URL(raw,w.location.href);
    if (target.origin !== host.origin) throw Error("offline");
    return fetch(target,{redirect:"error"});
  };
}

function resources(host,files,errors,width,trace=false) {
  class Resources extends ResourceLoader {
    fetch(raw,opts) {
      const url = new URL(raw);
      if (raw === "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js") return Promise.resolve(leaflet);
      if (url.origin !== host.origin) {
        if (opts.element?.localName === "script") errors.push(raw);
        return null; // No external fetches, including fonts, imagery or tiles.
      }
      if (opts.element?.localName === "link") {
        if (!files.has(url.pathname.slice(1))) errors.push(raw);
        return null; // No layout or CSS engine.
      }
      if (opts.element?.localName === "iframe") prepare(opts.element.contentWindow,host,width);
      const bytes = super.fetch(raw,opts);
      if (trace && url.pathname.startsWith("/engine/") && url.pathname.endsWith(".js"))
        return bytes.then(data => instrument(data.toString("utf8")));
      return bytes;
    }
  }
  return new Resources();
}

async function journey(region, {lang = "ru", width = 390, trace = true, log = false,
    site = build(region, read, {origin:"https://" + region + ".example"})} = {}) {
  const {files,manifest} = site, {version} = manifest;
  const host = await serve(files);
  const errors = [], calls = {}, results = [], visited = new Set();
  let dom;
  async function open(url) {
    assert.equal(url.origin,host.origin);
    dom?.window.close();
    const key = url.pathname.slice(1,-5);
    visited.add(key);
    const record = calls[key] ??= {};
    const vc = new VirtualConsole();
    vc.on("jsdomError", e => errors.push(key + " " + (e.detail?.stack || e.message)));
    dom = await JSDOM.fromURL(url.href,{runScripts:"dangerously",resources:resources(host,files,errors,width,trace),
      virtualConsole:vc, pretendToBeVisual:true, beforeParse(w) {
        if (trace) w.recordCalls = (name,api) => Object.fromEntries(Object.entries(api).map(([method, fn]) =>
          [method,typeof fn !== "function" ? fn : function(...args) {
            const label = name.slice(6) + "." + method;
            record[label] = 1 + (record[label] || 0);
            return fn.apply(api,args);
          }]));
        prepare(w,host,width);
      }});
    const w = dom.window;
    if (w.document.readyState !== "complete") await new Promise((ok,fail) => {
      const timer = setTimeout(() => fail(Error("load " + key)),10000);
      w.addEventListener("load",() => {clearTimeout(timer); ok();},{once:true});
    });
    await new Promise(resolve => setTimeout(resolve,40));
    assert.deepEqual(errors,[]);
    if (manifest.scope) {
      assert.equal(w.document.querySelector('[src*="regions/directory.js"],.region-btn'),null);
      for (const a of w.document.querySelectorAll(".site-nav a[href],#nav-menu a[href]")) {
        const target = new URL(a.href,w.location.href);
        if (target.origin === host.origin) assert(files.has(target.pathname.slice(1)||"index.html"),target.href);
        else assert.notEqual(target.hostname,"villae-romanae.com",target.href);
      }
    }
    return w.document;
  }
  try {
    const root = await fetch(host.origin);
    assert.equal(root.status,200);
    assert(Buffer.from(await root.arrayBuffer()).equals(files.get(manifest.home)));
    assert.deepEqual(await (await fetch(host.origin+"/release.json")).json(),manifest);
    for (const step of plan({region,lang,version,origin:host.origin,open})) {
      try {
        const detail = await step.run();
        await new Promise(resolve => setTimeout(resolve,20));
        assert.deepEqual(errors,[]);
        assert.deepEqual(host.missed,[]);
        results.push({id:step.id,detail});
        if (log) console.log(region,lang,width,step.id,detail);
      } catch (e) {
        throw Error([region,lang,width,step.id,e.message].join(" · "),{cause:e});
      }
    }
    if (trace) {
      const page = region==="israel" ? "timeline" : region+"-timeline";
      assert(calls[page]?.["Timeline.view"]>0,page+" · Timeline.view");
      if (region!=="israel") assert(calls[page]?.["Timeline.project"]>0,page+" · Timeline.project");
    }
    if (trace) for (const key of maps[region]) {
      const required = ["Locale.selector","Map.selection","Map.fragment","Map.search","Map.filters","Map.markers","Map.basemaps",
        "Map.syncMarkers","Card.model","Card.download","Publications.bibliography","Publications.risUrl"];
      if (region==="bodrum") required.push("Subjects.graph","Overlay.compile","Overlay.layer");
      for (const label of required) assert(calls[key]?.[label]>0, key + " · " + label);
    }
    return {region,version,lang,width,origin:host.origin,visited:[...visited],results,calls};
  } finally {
    dom?.window.close();
    host.close();
  }
}
module.exports = {journey,serve,prepare,resources};
if (require.main === module) (async () => {
  for (const id of process.argv.slice(2).length ? process.argv.slice(2) : regions) {
    for (const [lang,width] of [["ru",390],["en",1280]]) {
      const report = await journey(id,{lang,width,log:true});
      console.log(JSON.stringify(report.calls));
    }
  }
})().catch(e => {console.error(e);process.exitCode=1;});
