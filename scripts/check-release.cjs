// Fixture-based tests of mobile foreground and back/forward cache events. No network.
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const path = require("node:path");
process.chdir(path.join(__dirname, ".."));
execFileSync(process.execPath, ["scripts/release.cjs","--check"],{stdio:"inherit"});
require("./site-release.cjs").checkSites(require("./build-site.cjs").from(process.cwd()),
  require("../regions/profiles.json"));
const code = fs.readFileSync("release.js","utf8");
const settle = () => new Promise(r => setImmediate(r));
function page(reply, href="https://villae-romanae.com/sites.html?lang=ru&v=47.1&ref=a#sharon",region) {
  let now=100000, requests=0;
  const events={}, jumps=[];
  const on=(key,fn)=>events[key]=fn;
  const document={hidden:false,body:{dataset:{region}},documentElement:{dataset:{release:"48"}},addEventListener:on};
  const location={href,protocol:new URL(href).protocol,replace:u=>jumps.push(u)};
  const calls=[];
  const ctx={Date:{now:()=>now},location,document,AbortController,URL,setTimeout,clearTimeout,addEventListener:on,
    fetch:async(url,opts)=>{
      calls.push([url,opts]);
      return reply(requests++);
    }};
  vm.runInNewContext(code,ctx);
  return {location,document,calls,jumps,events,advance:()=>{now+=61000;}};
}
const ok = version=>({ok:true,json:async()=>({version})});
(async()=>{
  const a=page(i=>ok(i===0?48:49));
  await settle();
  a.events.pageshow({persisted:false});
  assert.equal(a.calls.length,1);
  assert.equal(a.jumps.length,0);
  assert.equal(a.calls[0][0].pathname,"/release.json");
  assert.equal(a.calls[0][1].cache,"no-store");
  assert.equal(a.calls[0][1].credentials,"omit");
  a.document.hidden=true; a.advance(); await a.events.visibilitychange();
  assert.equal(a.calls.length,1);
  a.document.hidden=false; await a.events.visibilitychange();
  assert.equal(a.calls.length,2);
  assert.notEqual(a.calls[0][0].search,a.calls[1][0].search);
  assert.deepEqual(a.jumps,["https://villae-romanae.com/sites.html?lang=ru&ref=a&vr=49#sharon"]);
  a.advance(); await a.events.visibilitychange(); assert.equal(a.jumps.length,1);
  const b=page(i=>ok(i?49:48),"https://villae-romanae.com/?lang=en#ibreika-villa");
  await settle(); b.events.pageshow({persisted:true}); await settle();
  assert.deepEqual(b.jumps,["https://villae-romanae.com/?lang=en&vr=49#ibreika-villa"]);
  for(const f of [()=>ok(null),()=>ok("50"),()=>ok(47),()=>ok(48),()=>ok(NaN),
    ()=>{throw Error("offline")},()=>({ok:false,json:async()=>({version:52})}),
    ()=>({ok:true,json:async()=>{throw Error("bad JSON")}})]){
    const p=page(f); await settle(); assert.equal(p.jumps.length,0);
  }
  const repeat=page(()=>ok(49),"https://villae-romanae.com/?lang=ru&vr=49#x");
  await settle();assert.equal(repeat.jumps.length,0);
  const scoped=()=>({ok:true,json:async()=>({version:49,scope:"israel"})});
  const other=page(scoped,"https://villae-romanae.com/bodrum.html?lang=en","bodrum");
  const israel=page(scoped);
  await settle();
  assert.equal(other.jumps.length,0);
  assert.equal(israel.jumps.length,1);
  const local=page(()=>ok(49),"file:///atlas/index.html");assert.equal(local.calls.length,0);
  const offline=page(i=>{if(!i) throw new Error("offline");return ok(49)});
  await settle();offline.advance();await offline.events.visibilitychange();assert.equal(offline.jumps.length,1);
  const race=page(()=>ok(50));race.document.hidden=true;await settle();assert.equal(race.jumps.length,0);
  console.log("Release checks passed: startup, visibility, bfcache, deduplication, offline, partial rollout and URLs.");
})().catch(e=>{console.error(e);process.exitCode=1});
