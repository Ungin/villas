"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");
const vm = require("node:vm");
const {execFileSync} = require("node:child_process");
const {JSDOM} = require("jsdom");
const {from,verifyDirectory} = require("../scripts/build-site.cjs");
const {build} = require("../scripts/site-inputs.cjs");
const {compareReleases,checkSites,receipt} = require("../scripts/site-release.cjs");
const profiles = require("../regions/profiles.json");
const root = path.resolve(__dirname,"..");
const read = from(root);
const load = require("../research/israel/check-ui.cjs");
const proposed = {brand:"HayaPo",origin:"https://hayapo.co.il"};

test("the release command only advances the requested site, including a content rollback", t=>{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),"atlas-release-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for (const file of ["engine","scripts","regions","latest",...fs.readdirSync(root).filter(x=>/\.(js|json|html|css)$/.test(x))])
    fs.cpSync(path.join(root,file),path.join(dir,file),{recursive:true});
  const local = from(dir);
  const get = ()=>JSON.parse(local("regions/profiles.json"));
  const run = (entry,...args)=>execFileSync(process.execPath,["scripts/"+entry+".cjs",...args],{
    cwd:dir,env:{...process.env,NODE_PATH:path.join(root,"node_modules"),SITE_ORIGIN:""},stdio:"pipe"});
  const stamp = (...args)=>run("release",...args);
  const snapshot = ()=>["release.json","index.html","regions/israel/home-index.js","regions/israel/timeline-index.js",
    ...Object.keys(profiles).filter(k=>k!=="israel").flatMap(id=>[...build(id,local).files].map(([name])=>"dist/"+id+"/"+name))]
    .map(name=>local(name));
  for (const id of Object.keys(profiles)) run("build-site",id);
  const before = snapshot(), version = get().israel.site.version;
  const file = "regions/israel/atlas.js", saved=local(file);
  const profile = get();
  Object.assign(profile.israel.site,proposed);
  fs.writeFileSync(path.join(dir,"regions/profiles.json"),JSON.stringify(profile));
  fs.appendFileSync(path.join(dir,file),"\n// local change\n");
  assert.throws(()=>checkSites(local,get()));
  assert.throws(()=>stamp(version,"--israel"));
  assert.throws(()=>stamp(version+1,"--site","unknown"));
  assert.deepEqual(get(),profile);
  stamp(version+1,"--israel");
  stamp("--check","--site","israel");
  const changed = get();
  compareReleases(profiles,changed);
  assert.equal(changed.israel.site.version,version+1);
  assert.notEqual(changed.israel.site.build,profiles.israel.site.build);
  assert.deepEqual(changed.bodrum,profiles.bodrum);
  assert.deepEqual(changed.pontus,profiles.pontus);
  assert.deepEqual(snapshot(),before);
  const folder = path.join(dir,"dist/israel");
  assert(local("dist/israel/"+file).equals(local(file)));
  fs.writeFileSync(path.join(folder,"extra.txt"),"exclude");
  assert.throws(()=>stamp("--check","--site","israel"));
  fs.writeFileSync(path.join(dir,file),saved);
  stamp(version+2,"--site","israel");
  verifyDirectory(folder,receipt("israel",get().israel));
  assert(local("dist/israel/"+file).equals(saved));
  assert.equal(JSON.parse(local("dist/israel/release.json")).version,version+2);
  assert.deepEqual(snapshot(),before);
  assert.throws(()=>compareReleases(get(),changed));
  const duplicate=structuredClone(changed);
  duplicate.israel.site.build=get().israel.site.build;
  assert.throws(()=>compareReleases(changed,duplicate));
});

test("standalone branding and canonical URLs survive language changes on the Israeli site",async()=>{
  const profile=structuredClone(profiles.israel);
  Object.assign(profile.site,proposed);
  const {files}=build("israel",read,{profile});
  const source=file=>files.get(file).toString("utf8");
  for (const page of profile.site.pages) {
    const dom=new JSDOM(source(page));
    const d=dom.window.document;
    try {
      const url=proposed.origin+"/"+(["index.html","latest/index.html"].includes(page)?"":page);
      assert.equal(d.querySelector("link[rel=canonical]").href,url);
      assert.equal(d.querySelector('meta[property="og:site_name"]').content,proposed.brand);
      assert(!/villae-romanae\.com|Villae\s+Romanae/i.test(source(page)));
      if (page==="latest/index.html") continue;
      assert.equal(d.querySelector('meta[property="og:url"]').content,url);
      assert.equal(d.querySelector(".nav-logo span").textContent,proposed.brand);
      assert.equal(d.querySelector(".nav-logo").getAttribute("aria-label"),proposed.brand);
    } finally { dom.window.close(); }
  }
  for (const page of ["index.html","timeline.html"]) {
    const {w,errors}=await load(page,"?lang=ru",390,{probe:true,read:source});
    try {
      for(const lang of ["en","ru"]){
        w.VRNav.setLang(lang);
        assert(w.document.title.endsWith(" · "+proposed.brand),w.document.title);
      }
      assert.deepEqual(errors,[]);
    } finally { w.close(); }
  }
  for(const origin of ["http://example.org","https://example.org/sub","https://example.org/"])
    assert.throws(()=>build("israel",read,{profile,origin}));
});

test("old home links keep the host, language, query and fragment",()=>{
  const profile=structuredClone(profiles.israel);
  Object.assign(profile.site,proposed);
  const {files}=build("israel",read,{profile});
  const source=files.get("regions/israel/atlas.js").toString("utf8");
  for(const [hash,page] of [["#ibreika-villa","villas.html"],["#site=ibreika-villa&q=A-8215","sites.html"],
      ["#period=byzantine","sites.html"],["#sharon","sites.html"]]){
    const url=new URL("/?lang=en&vr=71&ref=old"+hash,proposed.origin);
    let redirected;
    const done = new Error("navigated");
    url.replace=href=>{redirected=href;throw done;};
    assert.throws(()=>vm.runInNewContext(source,{URL,location:url}),e=>e===done);
    assert.equal(redirected,proposed.origin+"/"+page+url.search+url.hash);
  }
});

test("an open Israeli tab upgrades to restored content under a newer number only",async()=>{
  const current=profiles.israel.site.version+1;
  const responses=[{scope:"bodrum",version:current+1},{scope:"israel",version:current-1},
    {scope:"israel",version:current+1}];
  const jumps=[],events={};
  const href=proposed.origin+"/sites.html?lang=en&vr="+current+"#site=ibreika-villa&q=A-8215";
  let now=0;
  const listen=(name,fn)=>{events[name]=fn;};
  vm.runInNewContext(read("release.js").toString(),{
    Date:{now:()=>now},URL,AbortController,setTimeout,clearTimeout,addEventListener:listen,
    document:{body:{dataset:{region:"israel"}},documentElement:{dataset:{release:String(current)}},
      hidden:false,addEventListener:listen},
    location:{protocol:"https:",href,replace:u=>jumps.push(u)},
    fetch:async()=>({ok:true,json:async()=>responses.shift()})
  });
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(jumps,[]);
  now+=61000;
  await events.visibilitychange();
  assert.deepEqual(jumps,[]);
  now+=61000;
  await events.visibilitychange();
  assert.deepEqual(jumps,[href.replace("vr="+current,"vr="+(current+1))]);
});
