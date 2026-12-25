// node scripts/israel-indexes.cjs [--check] [--version N]
// Only the two projections are shipped. The catalogue remains the only data source.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const {gzipSync} = require("node:zlib");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root,file),"utf8");
const args = process.argv.slice(2);
const check = args.includes("--check");
const version = args.includes("--version") ? Number(args[args.indexOf("--version")+1]) : JSON.parse(read("release.json")).version;
assert(Number.isSafeInteger(version) && version>0,"Expected a positive integer release");

const files = ["periods.js","sites-data.js",...[
  "caesarea","sharon","bibliography","akko","beersheba","records","catalog","guide"
].map(name=>"regions/israel/"+name+".js")];
const ctx = vm.createContext({});
for(const file of files)vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
const {sites,periods,IL,guide} = vm.runInContext("({sites:ARCH_SITES,periods:PERIODS,IL,guide:ILGuide})",ctx);
const byId = new Map(sites.map(s=>[s.id,s]));
assert.equal(byId.size,sites.length,"Duplicate atlas ID");
const eraIds=new Set(periods.map(p=>p.id));
assert.equal(eraIds.size,periods.length,"Duplicate era ID");
for(const site of sites){
  assert.equal(new Set(site.periods).size,site.periods.length,"Duplicate era for "+site.id);
  assert(site.periods.includes(site.mainPeriod) && site.periods.every(id=>eraIds.has(id)),"Check eras for "+site.id);
}
assert.equal(periods.at(-1).end,1000,"Unexpected upper bound");

// Reading order, independent of the underlying data order. Where there are
// many records, balance regions, archaeology in context and places to visit.
const picks = {
  paleolithic:"nahal-mearot jaljuliya-acheulian ibreika-flint-c ibreika-flint-d",
  epipaleolithic:"ramat-poleg-flint even-yehuda-flint",
  neolithic:"shaar-hagolan",
  chalcolithic:"ein-gedi bs-beter",
  "bronze-early":"tel-arad eyal-bronze-a eyal-bronze-d",
  "bronze-middle":"ashkelon tel-poleg tel-zeror tel-hefer-slope",
  "bronze-late":"tel-hazor old-jaffa tel-girit",
  "iron-i":"tel-dor tel-miqne-ekron tel-bet-shemesh tel-shiloh",
  "iron-ii":"tel-megiddo tel-dan city-of-david tel-beer-sheva tel-lachish tel-gezer achziv sebastia-samaria",
  "babylonian-persian":"akko-tel tel-mikhmoret akko-piers kh-burin",
  hellenistic:"beit-guvrin-maresha akko-quay akko-stamps akko-heracles qumran alexandrium mikhmoret-road kfar-saba-millstone",
  roman:"caesarea-maritima masada beit-shean tzippori ibreika-villa jerusalem-archaeological-park avdat beit-shearim",
  byzantine:"apollonia-arsuf shivta beit-alfa taninim-dam akko-floor bs-hankin kiryat-nordau netanya-mosaic",
  "early-islamic":"ramla-white-mosque-pool khirbet-minya tel-gador apollonia-t ibreika-dinars kfar-saba-weight kfar-saba-mor"
};
assert.deepEqual(Object.keys(picks),Array.from(periods,p=>p.id),"Update the editorial itinerary");
const home = {
  version, size:sites.length,
  areas:Object.fromEntries(Object.keys(IL.zones).map(k=>[k,sites.filter(s=>IL.inZone(s,k)).length])),
  eras:periods.map(({id,name})=>({id,name:{ru:name.ru,en:name.en}})),
  rows:sites.map(s=>({id:s.id,periods:s.periods,facets:guide.entry(s)}))
};
const timeline = {
  version, size:sites.length,
  eras:periods.map(({id})=>{
    const chosen = picks[id].split(" ");
    const main = sites.filter(s=>s.mainPeriod===id).length;
    assert.equal(new Set(chosen).size,chosen.length,id+" duplicate pick");
    assert.equal(chosen.length,Math.min(8,main),id+" missing pick");
    const shown = chosen.map(key=>{
      const site = byId.get(key);
      assert.equal(site?.mainPeriod,id,"Check editorial pick "+key);
      return {id:key,name:{ru:site.name.ru,en:site.name.en}};
    });
    return {id,total:sites.filter(s=>s.periods.includes(id)).length,shown};
  })
};

// Compare exact IDs, including intersections and empty results, using the
// same filter implementation as both pages. Round-trip through JSON first.
const compact = JSON.parse(JSON.stringify(home));
const values = key=>["",...Object.keys(guide.labels[key])];
let cases=0;
for(const access of values("access"))for(const level of values("level"))for(const type of values("type")){
  const query = {access,level,type};
  const matches = rows=>Array.from(rows).filter(s=>guide.accepts(s,query));
  const originals = matches(sites), derived = matches(compact.rows);
  for(const era of ["",...periods.map(p=>p.id)]){
    const ids = rows=>rows.filter(s=>!era || s.periods.includes(era)).map(s=>s.id);
    assert.deepEqual(ids(derived),ids(originals),[access,level,type,era].join("/"));
    ++cases;
  }
}

const outputs = new Map();
for(const [name,index] of [["home",home],["timeline",timeline]]){
  const file = "regions/israel/"+name+"-index.js";
  const data = JSON.stringify(index,null,0).replaceAll("},{\"id\":","},\n{\"id\":");
  const source = "// Generated by scripts/israel-indexes.cjs. Edit the catalogue or the reading order.\n"+
    "const IL_"+name.toUpperCase()+"_INDEX = "+data+";\n";
  if(check)assert(read(file)===source,"Regenerate "+file);
  outputs.set(file,source);
}
const dependencies=html=>Array.from(html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))(?:\?[^"]*)?"/g),m=>m[1]);
const weight=files=>files.reduce((sum,file)=>sum+gzipSync(outputs.get(file) || read(file),{level:6}).length,0);
const landing = read("index.html");
const assets = dependencies(landing);
assert(assets.includes("regions/israel/home-index.js"),"Home index not linked");
const bytes = weight(["index.html",...assets]);
assert(bytes<60000,"Home exceeds 60 kB gzip: "+bytes);
for(const [page,index,consumer] of [["index.html","home","regions/israel/atlas.js"],["timeline.html","timeline","timeline.js"]]){
  const html=read(page);
  const scripts=Array.from(html.matchAll(/<script[^>]*\bsrc="([^"?]+)(?:\?[^"]*)?"/g),m=>m[1]);
  const pos=scripts.indexOf("regions/israel/"+index+"-index.js");
  assert(pos>=0 && pos<scripts.indexOf(consumer),page+" needs the index before "+consumer);
  assert(!/src="(?:sites-data|regions\/israel\/(?:caesarea|sharon|akko|beersheba|catalog|records))\.js/.test(html),page+" loads the full catalogue");
}
if(!check)for(const [file,source] of outputs)fs.writeFileSync(path.join(root,file),source);
console.log("Israel indexes v"+version+", "+cases+" filter combinations, "+bytes+" bytes gzip on home");
if(check){
  const map=["sites.html",...dependencies(read("sites.html"))];
  const epochs=["timeline.html",...dependencies(read("timeline.html"))];
  const incremental=weight(map.filter(file=>!assets.includes(file)));
  console.log("Local HTML/CSS/JS, gzip 6 (bytes). Timeline",weight(epochs),
    "map",weight(map),"map after home",incremental,"home + map",bytes+incremental);
}
