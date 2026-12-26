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
      const report = await journey("israel",{lang,width,trace:false,site:{files,manifest}});
      console.log(JSON.stringify({lang,width,steps:report.results.length,visited:report.visited}));
    }
  }
}
if (require.main===module) {
  const env = process.argv[2] || "preview";
  assert(["preview","production"].includes(env));
  verify(env==="preview").catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports = {validate,verify};
