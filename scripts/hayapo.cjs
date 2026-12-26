"use strict";
// Independent Direct Upload target. Requires no credentials to build, test or inspect.
const fs = require("node:fs");
const path = require("node:path");
const {createHash} = require("node:crypto");
const assert = require("node:assert/strict");
const {JSDOM} = require("jsdom");
const {site} = require("../engine");
const {from,verifyDirectory} = require("./build-site.cjs");
const {build} = require("./site-inputs.cjs");
const {receipt} = require("./site-release.cjs");
const profile = require("../regions/profiles.json").israel;
const root = path.resolve(__dirname,"..");
const origin = profile.site.origin;
const previewHost = profile.site.previewHost || "hayapo-preview.villae-romanae.com";
const digest = data => createHash("sha256").update(data).digest("hex");
const types = {js:"text/javascript",css:"text/css",html:"text/html",jpg:"image/jpeg",
  json:"application/json",xml:"application/xml",txt:"text/plain"};
const mime = file => {
  const type = types[path.extname(file).slice(1)];
  assert(type,"Unknown asset type: "+file);
  return type.startsWith("text/") ? type+"; charset=utf-8" : type;
};

function localized(bytes, lang) {
  const dom = new JSDOM(bytes.toString("utf8"));
  try {
    const d = dom.window.document;
    const fields = JSON.parse(d.body.dataset.edition)[lang];
    d.documentElement.lang = lang;
    d.documentElement.dir = profile.locales[lang];
    d.title = fields.title;
    d.querySelector("link[rel=canonical]").href = fields.url;
    d.querySelector('meta[name="description"]').content = fields.description;
    for (const [key,value] of Object.entries(fields))
      d.querySelector('meta[property="og:'+key+'"]').content = value;
    // Existing controllers use source-language text nodes for the return to RU.
    // The URL activates their full translation on boot, even with JS storage disabled.
    return Buffer.from(dom.serialize());
  } finally { dom.window.close(); }
}

function bundle(preview=true) {
  const expected = receipt("israel",profile);
  const {files,manifest} = build("israel",from(root));
  site.verify(files,expected);
  const [primary,...translations] = manifest.activeLocales;
  const paths = [...files.keys()].filter(p=>p!=="latest/index.html").map(p=>"/"+p);
  const urls = [];
  for (const page of profile.site.pages) {
    if (page === "latest/index.html") continue;
    const url = new URL(page==="index.html" ? "/" : "/"+page, origin);
    urls.push(url.href);
    for (const lang of translations) {
      url.searchParams.set("lang",lang);
      urls.push(url.href);
      files.set("localized/"+lang+"/"+page,localized(files.get(page),lang));
    }
  }
  files.delete("latest/index.html"); // the HTTP handler preserves the query and fragment
  const xml = urls.map(url=>"<url><loc>"+url.replaceAll("&","&amp;")+"</loc></url>").join("\n");
  files.set("sitemap.xml",Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n'+
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+xml+'\n</urlset>\n'));
  files.set("robots.txt",Buffer.from(preview ? "User-agent: *\nDisallow: /\n" :
    "User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n"));
  paths.push("/robots.txt","/sitemap.xml");
  const settings = {host:new URL(origin).hostname,preview:preview ? previewHost : null,
    paths,primary,translations,version:manifest.version};
  const worker = "const SITE = "+JSON.stringify(settings)+";\n"+fs.readFileSync(path.join(__dirname,"hayapo-worker.mjs"),"utf8");
  const upload = {}, data = new Map();
  for (const [file,bytes] of files) {
    const type = mime(file);
    const hash = digest(Buffer.concat([Buffer.from(type+"\0"),bytes])).slice(0,32);
    upload["/"+file] = {hash,size:bytes.length};
    data.set(hash,{type,value:bytes.toString("base64")});
  }
  const name = preview ? previewHost.split(".")[0] : "hayapo";
  const metadata = {main_module:"worker.mjs",compatibility_date:"2026-01-01",
    bindings:[{type:"assets",name:"ASSETS"}],
    assets:{config:{html_handling:"none",not_found_handling:"none",run_worker_first:true}}};
  const delivery = digest(JSON.stringify([name,metadata,worker,upload]));
  return {name,files,settings,manifest,metadata,upload,worker,data,delivery};
}

// Same allowlist for Cloudflare's optional legacy rule and the route tests.
// Explicit paths only, with the incoming query preserved. No catch-all.
function legacy() {
  const paths = ["/","/latest","/latest/",...profile.site.pages.map(p=>"/"+p)];
  return {description:"HayaPo – Israel pages only",enabled:true,action:"redirect",
    expression:'(http.host in {"villae-romanae.com" "www.villae-romanae.com"} and http.request.uri.path in {'+
      paths.map(p=>JSON.stringify(p)).join(" ")+'})',
    action_parameters:{from_value:{status_code:302,preserve_query_string:true,
      target_url:{expression:'concat("'+origin+'", http.request.uri.path)'}}}};
}

async function publish(target,api) {
  const {name,upload,data,metadata,worker} = target;
  const script = "/workers/scripts/"+name;
  const {buckets,jwt} = await api(script+"/assets-upload-session","POST",{manifest:upload});
  let completion = buckets.length ? null : jwt;
  for (const bucket of buckets) {
    const form = new FormData();
    for (const hash of bucket) {
      const {type,value} = data.get(hash);
      form.append(hash,new Blob([value],{type}),hash);
    }
    const result = await api("/workers/assets/upload?base64=true","POST",form,jwt);
    if (result.jwt) completion = result.jwt;
  }
  assert(completion,"Incomplete asset session");
  const form = new FormData();
  const meta = {...metadata,assets:{...metadata.assets,jwt:completion}};
  form.append("metadata",new Blob([JSON.stringify(meta)],{type:"application/json"}));
  form.append("worker.mjs",new Blob([worker],{type:"application/javascript+module"}),"worker.mjs");
  return api(script,"PUT",form);
}

async function main() {
  const [command="inspect",env="preview",confirmation] = process.argv.slice(2);
  assert(["preview","production"].includes(env));
  if (command==="legacy") return console.log(JSON.stringify(legacy(),null,2));
  verifyDirectory(path.join(root,"dist/israel"),receipt("israel",profile));
  if (env==="production" && command==="publish") assert(!profile.site.previewHost,"Experimental preview only");
  const target = bundle(env==="preview");
  const {name,delivery,manifest,files} = target;
  console.log(JSON.stringify({name,delivery,manifest,files:files.size}));
  if (command==="inspect") return;
  assert(command==="publish" && confirmation===delivery,"Specify the inspected delivery digest");
  // Do not promote a local build that differs from the accepted preview.
  if (env==="production") await require("./hayapo-check.cjs").verify(true);
  const {CLOUDFLARE_ACCOUNT_ID:id,CLOUDFLARE_API_TOKEN:token} = process.env;
  assert(/^[a-f0-9]{32}$/.test(id) && token,"Missing Cloudflare deployment credentials");
  const api = async (route,method,body,bearer=token)=>{
    const headers = {Authorization:"Bearer "+bearer};
    if (!(body instanceof FormData)) {
      headers["Content-Type"]="application/json";
      body=JSON.stringify(body);
    }
    const response = await fetch("https://api.cloudflare.com/client/v4/accounts/"+id+route,
      {method,headers,body,redirect:"error"});
    const reply = await response.json();
    assert(response.ok && reply.success,"Cloudflare "+response.status+" "+JSON.stringify(reply.errors));
    return reply.result;
  };
  const result = await publish(target,api);
  console.log(JSON.stringify({name,delivery,deployment:result.deployment_id,etag:result.etag}));
  if (env==="preview") await require("./hayapo-check.cjs").verify(true);
}
module.exports = {bundle,legacy,publish,previewHost,mime};
if (require.main===module) main().catch(error=>{console.error(error.message);process.exitCode=1;});
