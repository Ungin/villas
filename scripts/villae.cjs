"use strict";
const path = require("node:path");
const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");
const {JSDOM} = require("jsdom");
const {site,localization} = require("../engine");
const {from} = require("./build-site.cjs");
const {build} = require("./site-inputs.cjs");
const {load} = require("./atlas-adapters.cjs");
const {createJourneys} = require("../checks/routes.js");
const labels = require("../checks/labels.js");
const profiles = require("../regions/profiles.json");
const config = require("../editions/villae/site.json");
const {name,origin,regions,version} = config;
const read = from(path.resolve(__dirname,".."));
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const types = {js:"text/javascript",css:"text/css",html:"text/html",jpg:"image/jpeg",
  json:"application/json",xml:"application/xml",txt:"text/plain"};

function render(file,bytes,counts) {
  const dom = new JSDOM(bytes.toString(),{url:origin+"/"+file});
  try {
    const d = dom.window.document;
    d.documentElement.dataset.release = version;
    if (file === "index.html") {
      const copy = {...config.copy,...regions};
      localization.requireComplete(config,copy);
      const script = d.createElement("script");
      script.id = "copy";
      script.type = "application/json";
      script.textContent = JSON.stringify(copy).replaceAll("<","\\u003c");
      d.head.append(script);
      for (const el of d.querySelectorAll("[data-key]")) el.textContent = copy[el.dataset.key].ru;
      d.title = copy.title.ru+" · Villae Romanae";
      d.querySelector("meta[name=description]").content = copy.intro.ru;
      d.querySelector("nav").setAttribute("aria-label",copy.lang.ru);
      for (const id of Object.keys(regions))
        d.querySelector('article[data-region="'+id+'"] .stat b').textContent = counts[id];
    } else if (file.startsWith("checks/")) {
      for (const o of d.querySelectorAll("#region option"))
        if (o.value !== "all" && !Object.hasOwn(regions,o.value)) o.remove();
    } else {
      const directory = d.createElement("script");
      directory.src = "regions/directory.js";
      d.querySelector('script[src^="nav.js"]').before(directory);
      d.querySelector(".nav-logo").href = "index.html";
    }
    if (!file.startsWith("checks/")) {
      const canonical = d.querySelector("link[rel=canonical]") || d.createElement("link");
      canonical.rel = "canonical";
      canonical.href = origin+"/"+(file === "index.html" ? "" : file);
      d.head.append(canonical);
    }
    for (const el of d.querySelectorAll("script[src],link[rel=stylesheet]")) {
      const key = el.hasAttribute("src") ? "src" : "href";
      const ref = el.getAttribute(key);
      if (new URL(ref,d.URL).origin === origin) el.setAttribute(key,ref.split("?")[0]+"?v="+version);
    }
    return Buffer.from(dom.serialize());
  } finally { dom.window.close(); }
}

function diagnostics(files) {
  const routes = createJourneys();
  assert.deepEqual(routes.regions,Object.keys(regions));
  const keys = ["title","intro","route","screen","ready","running","paused","stopped","passed","failed",
    "start","pause","resume","again","next","stop","report","empty","note",...routes.regions];
  for (const region of routes.regions)
    keys.push(...routes.plan({region,lang:"ru"}).map(s=>s.id));
  const copy = Object.fromEntries(keys.map(k=>{assert(labels[k],k);return [k,labels[k]]}));
  copy.all = ["Оба атласа","Both atlases","שני האטלסים","Her iki atlas"];
  files.set("checks/labels.js",Buffer.from('"use strict";\nconst CheckLabels = '+JSON.stringify(copy)+';\n'));
  files.set("checks/routes.js",Buffer.from('"use strict";\nconst Journeys = ('+createJourneys+')();\n'));
  for (const file of ["index.html","screen.css","screen.js"]) files.set("checks/"+file,read("checks/"+file));
}

function assemble() {
  const inputs = new Map(), counts = {};
  for (const id of Object.keys(regions)) {
    const {files} = build(id,read);
    site.verify(files,{scope:id,...profiles[id].site});
    counts[id] = load(id,k=>files.get(k).toString()).sites.length;
    for (const [file,bytes] of files) {
      if (file === "index.html" || file === "release.json") continue;
      assert(!inputs.has(file) || inputs.get(file).equals(bytes),"Conflicting assets: "+file);
      // Omit editorial comparisons in line comments of the coastal sources.
      const clean = file.startsWith("regions/") && file.endsWith(".js")
        ? Buffer.from(bytes.toString().replace(/^\/\/.*\bIsrael\b.*$/gm,"")) : bytes;
      inputs.set(file,clean);
    }
  }
  diagnostics(inputs);
  inputs.set("index.html",read("editions/villae/index.html"));
  inputs.set("regions/directory.js",Buffer.from("window.VRDirectory = "+JSON.stringify(regions)+";\n"));
  const pages = [], assets = [];
  for (const file of inputs.keys()) (file.endsWith(".html") ? pages : assets).push(file);
  const {files,manifest} = site.assemble({id:"villae",profile:config,version,home:"index.html",pages,assets,
    read:file=>inputs.get(file),transform:(file,bytes)=>file.endsWith(".html") ? render(file,bytes,counts) : bytes});
  site.verify(files,{scope:"villae",version,build:config.build});
  return {files,manifest,counts};
}

function bundle() {
  const {files,manifest,counts} = assemble();
  // Both regional update controllers use the same public, unscoped release.
  files.set("release.json",Buffer.from(JSON.stringify({version,home:manifest.home})+"\n"));
  const urls = [...files.keys()].filter(f=>f.endsWith(".html") && !f.startsWith("checks/"))
    .map(f=>"<url><loc>"+origin+"/"+(f==="index.html" ? "" : f)+"</loc></url>");
  files.set("sitemap.xml",Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n'+
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join("\n")+'\n</urlset>\n'));
  files.set("robots.txt",Buffer.from("User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n"));
  const settings = {host:new URL(origin).hostname,version,paths:[...files.keys()].map(k=>"/"+k)};
  const worker = "const SITE = "+JSON.stringify(settings)+";\n"+read("editions/villae/worker.mjs");
  const upload = {}, data = new Map();
  for (const [file,bytes] of files) {
    const mime = types[path.extname(file).slice(1)];
    assert(mime,file);
    const type = mime.startsWith("text/") ? mime+"; charset=utf-8" : mime;
    const hash = digest(Buffer.concat([Buffer.from(type+"\0"),bytes])).slice(0,32);
    upload["/"+file] = {hash,size:bytes.length};
    data.set(hash,{type,value:bytes.toString("base64")});
  }
  const metadata = {main_module:"worker.mjs",compatibility_date:"2026-01-01",
    bindings:[{type:"assets",name:"ASSETS"}],
    assets:{config:{html_handling:"none",not_found_handling:"none",run_worker_first:true}}};
  const delivery = digest(JSON.stringify([name,metadata,worker,upload]));
  return {name,files,manifest,counts,metadata,worker,upload,data,delivery};
}

module.exports = {assemble,bundle,config};
if (require.main === module) {
  const {name,files,manifest,counts,delivery} = bundle();
  console.log(JSON.stringify({name,files:files.size,manifest,counts,delivery}));
}
