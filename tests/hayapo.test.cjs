"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {JSDOM} = require("jsdom");
const {bundle,legacy,publish,mime} = require("../scripts/hayapo.cjs");
const {validate} = require("../scripts/hayapo-check.cjs");
const {build} = require("../scripts/site-inputs.cjs");
const {from} = require("../scripts/build-site.cjs");
const {israel} = require("../regions/profiles.json");
const load = require("../research/israel/check-ui.cjs");
const preview = bundle(true), live = bundle(false);
const origin = israel.site.origin;
const pages = israel.site.pages.filter(f=>!f.startsWith("latest/"));

function mock(target, corrupt) {
  return async (url,init={})=>{
    const {handle} = await import("../scripts/hayapo-worker.mjs");
    return handle(new Request(url,init),{async fetch(req) {
      const file = new URL(req.url).pathname.slice(1);
      const bytes = target.files.get(file);
      if (!bytes) return new Response(null,{status:404});
      const headers = {"Content-Type":mime(file),"ETag":'"test-tag"'};
      if (req.headers.get("if-none-match")===headers.ETag) return new Response(null,{status:304,headers});
      return new Response(file===corrupt ? "changed" : bytes,{headers});
    }},target.settings);
  };
}
test("HayaPo delivery verifies both hosts, rejects altered content and preserves old link parameters",async()=>{
  await validate(true,mock(preview));
  await validate(false,mock(live));
  await assert.rejects(validate(true,mock(preview,"sites.js")),/Content differs/);
  const request = mock(live);
  const www = await request("https://www.hayapo.co.il/sites.html?area=sharon&lang=en");
  assert.equal(www.headers.get("location"),origin+"/sites.html?area=sharon&lang=en");
  assert.equal((await request("https://unknown.invalid/")).status,404);
  assert.equal((await request(origin+"/",{method:"POST"})).status,405);
  assert.doesNotMatch((await request(origin+"/nav.js?v=1")).headers.get("cache-control"),/immutable/);
  const rule = legacy();
  assert.equal(rule.action_parameters.from_value.status_code,302);
  assert(rule.action_parameters.from_value.preserve_query_string);
  assert(!/pontus|bodrum|release.json|checks/.test(rule.expression));
  assert.deepEqual([...rule.expression.matchAll(/"(\/[^"]*)"/g)].map(m=>m[1]),
    ["/","/latest","/latest/",...israel.site.pages.map(p=>"/"+p)]);
});
test("HayaPo publishes all three active locales with matching canonicals, social metadata and sitemap",()=>{
  assert.notEqual(live.delivery,preview.delivery);
  assert.equal(live.manifest.build,preview.manifest.build);
  assert.equal(live.manifest.version,israel.site.version);
  assert.equal(israel.lastYearCE,1000);
  assert.equal(israel.locales.he,"rtl");
  const map = new JSDOM(live.files.get("sitemap.xml").toString(),{contentType:"application/xml"});
  const urls = [...map.window.document.querySelectorAll("loc")].map(el=>el.textContent);
  map.window.close();
  assert.equal(urls.length,pages.length*3);
  assert(live.files.get("robots.txt").toString().includes("Sitemap: "+origin+"/sitemap.xml"));
  assert(preview.files.get("robots.txt").toString().includes("Disallow: /"));
  for (const page of pages) for (const lang of ["ru","en","he"]) {
    const raw = live.files.get((lang==="ru"?"":"localized/"+lang+"/")+page).toString();
    const dom = new JSDOM(raw);
    const d = dom.window.document;
    const canonical = origin+"/"+(page==="index.html"?"":page)+(lang==="ru"?"":"?lang="+lang);
    assert(urls.includes(canonical));
    assert.equal(d.documentElement.lang,lang);
    assert.equal(d.querySelector('link[rel="canonical"]').href,canonical);
    assert.deepEqual([...d.querySelectorAll("link[hreflang]")].map(el=>el.hreflang),["ru","en","he"]);
    assert.equal(d.querySelector('meta[property="og:url"]').content,canonical);
    assert.equal(d.querySelector('meta[property="og:title"]').content,d.title);
    assert.equal(d.querySelector('meta[property="og:description"]').content,d.querySelector('meta[name="description"]').content);
    assert(d.querySelector('meta[property="og:image"]').content.startsWith("https://"));
    assert(!d.querySelector(".atlas-seal"));
    assert.equal(d.querySelector(".nav-logo").textContent,"HayaPo");
    assert(raw.indexOf("<meta charset")<1024);
    dom.window.close();
  }
});
test("HayaPo language changes keep the wordmark, title, metadata and compact menu on all pages",async()=>{
  const read = name=>live.files.get(name).toString();
  for (const page of pages) {
    const {w,d,errors} = await load(page,"?lang=en",360,{probe:true,read});
    try {
      for (const lang of ["ru","en","he"]) {
        w.VRNav.setLang(lang);
        await new Promise(done=>setImmediate(done));
        assert.equal(d.documentElement.lang,lang);
        assert(d.title.endsWith(" · HayaPo"),page);
        assert.equal(d.querySelector('meta[property="og:title"]').content,d.title);
        assert.equal(new URL(d.querySelector('link[rel=canonical]').href).search,lang==="ru"?"":"?lang="+lang);
        assert.equal(d.querySelectorAll("#nav-menu a[data-nav]").length,4);
        assert.deepEqual(errors,[]);
      }
    } finally {w.close();}
  }
});
test("HayaPo requires complete descriptor translations and declared assets",()=>{
  const read = from(require("node:path").resolve(__dirname,".."));
  function modified(update) {
    return build("israel",file=>{
      const bytes = read(file);
      if (!file.endsWith("/hayapo.json")) return bytes;
      const data = JSON.parse(bytes);
      update(data);
      return JSON.stringify(data);
    });
  }
  assert.throws(()=>modified(data=>delete data.pages["akko.html"].title.he),/Incomplete/);
  assert.throws(()=>modified(data=>data.script="../x.js"),/Unlisted/);
});
test("HayaPo upload requires a completed asset session and binds only the chosen service",async()=>{
  const calls = [];
  const hash = Object.values(preview.upload)[0].hash;
  const api = async (path,method,body,token)=>{
    calls.push(path);
    if (path.endsWith("session")) {
      assert.deepEqual(body.manifest,preview.upload);
      return {buckets:[[hash]],jwt:"upload"};
    }
    if (path.includes("base64")) {
      assert.equal(token,"upload");
      assert.equal(await body.get(hash).text(),preview.data.get(hash).value);
      return {jwt:"complete"};
    }
    assert.equal(method,"PUT");
    const metadata = JSON.parse(await body.get("metadata").text());
    assert.equal(metadata.assets.jwt,"complete");
    assert.equal(metadata.assets.config.html_handling,"none");
    assert.equal(await body.get("worker.mjs").text(),preview.worker);
    return {etag:"receipt"};
  };
  assert.equal((await publish(preview,api)).etag,"receipt");
  assert.equal(calls.at(-1),"/workers/scripts/"+preview.name);
  await assert.rejects(publish(preview,async path=>path.endsWith("session") ?
    {buckets:[[hash]],jwt:"upload"} : {}),/Incomplete asset session/);
});
