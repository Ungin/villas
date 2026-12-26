"use strict";
const assert = require("node:assert/strict");
const {setTimeout:delay} = require("node:timers/promises");
const {bundle,config} = require("./villae.cjs");
const {journey} = require("./journeys.cjs");

const blocked = ["/sites.html","/villas.html","/akko.html","/beersheba.html","/timeline.html",
  "/sites","/sites-data.js","/data.js","/regions/israel/sharon.js","/regions/profiles.json",
  "/research/israel/","/localized/en/index.html","/checks/../sites.html?lang=ru","/README.md"];

async function validate(get=fetch) {
  const {origin,version} = config;
  const www = origin.replace("://","://www.");
  const {files,delivery,upload,data} = bundle();
  const received = new Map();
  async function request(url,options={}) {
    for (let i=0; i<3; ++i) {
      try {
        const result = await get(new URL(url,origin),{redirect:"manual",signal:AbortSignal.timeout(20000),...options});
        if (result.status < 500 || i===2) return result;
        await result.body?.cancel();
      } catch (error) { if (i===2) throw error; }
      await delay((i+1)*600);
    }
  }
  const checks = [...files].map(([file,bytes])=>async()=>{
    const pinned = /\.(js|css)$/.test(file);
    const path = "/"+file+(pinned ? "?v="+version : "");
    const response = await request(path);
    assert.equal(response.status,200,path);
    assert.equal(response.headers.get("x-villae-release"),String(version),path);
    const expected = data.get(upload["/"+file].hash).type.split(";")[0];
    assert.equal(response.headers.get("content-type")?.split(";")[0],expected,path);
    assert.match(response.headers.get("cache-control"),pinned ? /immutable/ :
      file==="release.json" ? /no-store/ : /no-cache/,path);
    const actual = Buffer.from(await response.arrayBuffer());
    assert(actual.equals(bytes),"Bytes differ: "+path);
    received.set(file,actual);
  });
  for (const host of [origin,www]) for (const path of blocked) checks.push(async()=>{
    const response = await request(host+path);
    assert.equal(response.status,404,host+path);
    assert.equal(response.headers.get("location"),null,host+path);
    assert.equal(await response.text(),"404",host+path);
  });
  const work = async()=>{while(checks.length) await checks.shift()()};
  await Promise.all(Array.from({length:5},work));
  for (const [path,file] of [["/","index.html"],["/checks/","checks/index.html"]]) {
    const result = await request(path+"?lang=en&vr=73");
    assert(Buffer.from(await result.arrayBuffer()).equals(files.get(file)),path);
  }
  for (const [url,status,to] of [[www+"/",308,"/"],[www+"/pontus.html",308,"/pontus.html"],
    ["/latest/",302,"/"],["/checks",308,"/checks/"]]) {
    const reply = await request(url+"?lang=en");
    assert.equal(reply.status,status,url);
    assert.equal(reply.headers.get("location"),origin+to+"?lang=en"+(status===302?"&vr="+version:""),url);
  }
  const tag = (await request("/release.json")).headers.get("etag");
  assert(tag,"Missing ETag");
  for (const [value,status] of [['"previous-release"',200],[tag,304]])
    assert.equal((await request("/release.json",{headers:{"If-None-Match":value}})).status,status,value);
  return {files:received,manifest:JSON.parse(received.get("release.json")),delivery};
}

async function verify() {
  const {files,manifest,delivery} = await validate();
  console.log({files:files.size,manifest,delivery,absent:blocked.length*2});
  for (const id of Object.keys(config.regions)) for (const lang of config.activeLocales)
    for (const width of [390,1280]) {
      const report = await journey(id,{lang,width,trace:false,site:{files,manifest}});
      console.log(id,lang,width,report.results.length,report.visited);
    }
}
module.exports = {validate,blocked};
if (require.main === module) verify().catch(e=>{console.error(e);process.exitCode=1});
