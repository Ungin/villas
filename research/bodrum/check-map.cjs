// Offline checks for the catalogue and the reader-facing text. No browser or network required.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const context = vm.createContext({URL});
vm.runInContext(read("engine/publications/runtime.js"), context);
for (const file of ["periods", "sites-data", "myndos", "east", "images", "region", "publications", "guide"]) {
  vm.runInContext(read("regions/bodrum/" + file + ".js"), context, {filename:file});
}
const {atlas, guide, areas, connections} = vm.runInContext(
  "({atlas:ATLAS,guide:BODRUM_GUIDE,areas:BODRUM_AREAS,connections:BODRUM_CONNECTIONS})", context);
const ids = new Set(atlas.sites.map(s => s.id));
const periods = new Set(atlas.periods.map(p => p.id));
assert.equal(ids.size, atlas.sites.length, "Duplicate site id");
assert.equal(periods.size, atlas.periods.length, "Duplicate period id");
function checkText(value) {
  assert(value && typeof value === "string");
  assert(!/[?？]/.test(value),value);
}
function checkUrl(url) {
  assert.equal(new URL(url).protocol,"https:",url);
}
const visited = new Set();
for (const pair of connections) {
  assert(pair.length===2 && pair[0]!==pair[1] && pair.every(id=>ids.has(id)),pair);
  const key = [...pair].sort().join("/");
  assert(!visited.has(key),key);
  visited.add(key);
}
for (const site of atlas.sites) {
  assert(guide.articles[site.id],site.id);
  assert(["area","catalogue","paper","disputed"].includes(site.precision || "catalogue"));
  assert(site.links.length && site.bibliography.length,site.id);
  if (site.access==="closed" || site.access==="submerged") assert(!guide.trails[site.id]);
  assert(areas[site.area] && atlas.shapes[site.type],site.id);
  assert(site.periods.includes(site.mainPeriod) && site.periods.every(id => periods.has(id)),site.id);
  const [lat,lon] = site.coords;
  assert(lat > 36.8 && lat < 37.4 && lon > 27 && lon < 28,site.id);
  assert(fs.existsSync(path.join(root,site._libRef)),site.id);
  for (const ref of [...site.links,...site.bibliography]) checkUrl(ref.url);
  for (const lang of ["ru","en"]) {
    for (const field of ["name","highlight","desc","accessNote","periodText","modernPlace"]) checkText(site[field][lang]);
    checkText(atlas.mapText[lang].typeName[site.type]);
  }
}
for (const group of [atlas.images,guide.trails,guide.articles,guide.resources]) {
  for (const id of Object.keys(group)) assert(ids.has(id),id);
}
for (const photo of Object.values(atlas.images)) {
  assert(photo.file && photo.credit && photo.license && photo.page.startsWith("https://commons.wikimedia.org/wiki/File:"));
  checkText(photo.caption.ru);
  checkText(photo.caption.en);
}
for (const url of Object.values(guide.trails)) checkUrl(url);
for (const row of [...Object.values(guide.resources).flat(),...guide.features,...guide.west]) {
  row.slice(0,-1).forEach(checkText);
  checkUrl(row.at(-1));
}
const westStage=JSON.parse(read("research/bodrum/checkpoint.json")).stages.find(s=>s.id===7);
assert.equal(guide.west.length,6);
assert.deepEqual(Array.from(guide.west,row=>row[0]),westStage.claims.filter(c=>!ids.has(c.subject)).map(c=>c.subject));
assert(guide.west.every(([key])=>!ids.has(key)),"Sector records must not become pins without a surveyed position");
const sources = read("research/bodrum/_sources.md");
for (const [label,title,url] of atlas.reading) {
  checkText(title);
  assert(sources.includes(url),label);
}
for (const lang of ["ru","en"]) {
  for (const period of atlas.periods) checkText(period.blurb[lang]);
  Object.values(atlas.timelineText[lang]).forEach(checkText);
}
console.log("Bodrum · RU/EN ·",ids.size,"sites ·",Object.keys(atlas.images).length,"landscapes ·",guide.features.length,"landmarks ·",guide.west.length,"west sector records");

// Independently compare five symbols on the report grid to catalogue pins.
// Neither the catalogue nor a printed symbol gives a surveyed ground control point.
const {readPlan,grid}=require("./grid.cjs");
const point=id=>atlas.sites.find(s=>s.id===id).coords;
function metres(a,b) {
  const [e,n]=grid(...a), [x,y]=grid(...b);
  return Math.hypot(e-x,n-y);
}
const offsets=[
  ["hal-myndos",527,1125],["hal-mausoleum",725,1118],["hal-theatre",677,1065],
  ["hal-hospital",820,1062],["hal-salmakis",668,1300]
].map(([id,x,y])=>Math.round(metres(point(id),readPlan([x,y]))));
assert(offsets.every(m=>m<45),offsets);
console.log("2023 fig. 1 · catalogue offsets (m)",offsets);
for(const [id,x,y] of [["hal-west",512,1146],["hal-charidemos",633,1146]]) {
  assert.deepEqual([...point(id)],readPlan([x,y]),id);
}
const {subjects,overlay}=require("../../engine");
const {bodrumPlans}=require("../../regions/bodrum/plans.js");
const plans=bodrumPlans(atlas,vm.runInContext("BODRUM_REFS",context),subjects,overlay);
const traces=plans.rows.filter(row=>row.paths);
assert.deepEqual(plans.checks.map(c=>Math.round(c.metres)),offsets);
const sectors=westStage.claims.filter(c=>c.field==="sectorOnHarita2");
assert.equal(sectors.length,9);
for(const {subject,value} of sectors) {
  const mark=plans.rows.find(r=>r.site===subject);
  assert.deepEqual(mark.plan.project(value),mark.centre);
}
const zones=plans.rows.filter(r=>r.shape==="zone");
assert.equal(zones.length,12);
for(const row of zones) assert.deepEqual([...row.centre],[...point(row.site)],row.id);
assert.equal(plans.rows.find(r=>r.id==="tomb-a").plan.project,null);
console.log("Strata · 9 one-anchor sectors, 3 generalized sectors, Tomb A unplaced");
const pixels={
  wall:[[[503,1205],[515,1203],[516,1176],[526,1132]],[[530,1119],[539,1101],[577,1044],[605,998],[646,1001],[665,1009]]],
  street:[[[527,1125],[685,1116],[737,1113]]],
  terrace:[[[685,1116],[736,1113],[737,1135],[686,1138]]]
};
assert.equal(traces.length,Object.keys(pixels).length);
for(const row of traces) {
  assert(ids.has(row.site));
  assert.equal(JSON.stringify(row.paths),JSON.stringify(pixels[row.id].map(p=>p.map(readPlan))));
  Object.values(row.title).forEach(checkText);
  checkUrl(row.source.url);
  checkUrl(row.plan.document.url);
}
const [a,b,c]=traces.find(r=>r.id==="terrace").paths[0];
assert(Math.abs(metres(a,b)-242)<4 && Math.abs(metres(b,c)-105)<4);
for(const page of ["bodrum.html","bodrum-timeline.html"]) {
  const files=[...read(page).matchAll(/src="regions\/bodrum\/([\w-]+)\.js\?v=(\d+)"/g)];
  assert.equal(new Set(files.map(m=>m[2])).size,1);
  assert.deepEqual(files.map(m=>m[1]),page==="bodrum.html"?
    ["periods","sites-data","myndos","east","images","region","publications","guide","groups","map","plans","archaeology"]:
    ["periods","sites-data","myndos","east","region","publications"]);
}

vm.runInContext(read("regions/bodrum/groups.js"),context);
const {rules,partition}=vm.runInContext("BODRUM_GROUPS",context);
for(const rule of rules) {
  assert(rule.ids.every(id=>ids.has(id)) && new Set(rule.ids).size===rule.ids.length);
  ["ru","en"].forEach(lang=>checkText(rule.name[lang]));
}
for(const site of atlas.sites) {
  assert(atlas.images[site.id] || guide.resources[site.id]?.length,"Missing illustration or source: "+site.id);
}
const countByEra=era=>atlas.sites.filter(s=>s.area==="hal" && s.periods.includes(era)).length;
assert.deepEqual(["classical","hellenistic","roman","late-antique"].map(countByEra),[4,2,2,4]);
for(const visible of [atlas.sites,...atlas.periods.map(p=>atlas.sites.filter(s=>s.periods.includes(p.id)))]) {
  for(let z=10;z<=19;z++) {
    const {singles,groups}=partition(visible,z,null);
    const all=[...singles,...groups.flatMap(g=>g.sites)];
    assert.equal(all.length,visible.length);
    assert.equal(new Set(all).size,visible.length);
    for(const group of groups) {
      const parts=partition(group.sites,group.split,null);
      assert(parts.singles.length+parts.groups.length>1,"Group does not split on click");
    }
    for(const s of visible) assert(partition(visible,z,s.id).singles.includes(s),"Selected site hidden");
    if(z===19) assert.equal(groups.length,0);
  }
}
const termera=vm.runInContext("TERMERA_SECTORS",context);
assert.equal(termera.length,12);
for(const row of termera) {
  const s=atlas.sites.find(x=>x.id===row.id);
  assert(s.precision==="area" && !s.localizationCertain && s.access==="unknown");
  assert(s.mainPeriod==="undated" && s.bibliography.some(r=>r.url.endsWith(s.type==="necropolis"?"#page=4":"#page=265")));
  assert(westStage.claims.some(c=>c.subject===row.id));
}
assert.equal(partition(atlas.sites,17,null).singles.filter(s=>s.id.startsWith("termera-")).length,12);
const urls=new Set();
let cards=0;
for(const site of atlas.sites) {
  const expected=new Set([...site.links,...site.bibliography,...(guide.resources[site.id]||[])]
    .map(a=>(a.url||a[2]).split("#")[0]).filter(u=>/\.pdf(?:[?]|$)|\/download\/article-file\//i.test(u)));
  const files=guide.sitePdfs(site);
  if(files.length) cards++;
  assert.equal(files.length,expected.size,site.id);
  for(const f of files) {
    assert(expected.delete(f.url) && f.title && Number.isSafeInteger(f.bytes) && f.bytes>0,site.id);
    assert(f.links.every(row=>row[2].split("#")[0]===f.url));
    for(const ru of [true,false]) assert(guide.sizeLabel(f.bytes,ru).endsWith(ru?"Б":"B"));
    urls.add(f.url);
  }
}
assert.equal(urls.size,guide.papers.size);
assert.equal(guide.sitePdfs(atlas.sites.find(s=>s.id==="termera-watch"))[0].bytes,1242483);
console.log("PDF ·",urls.size,"documents on",cards,"cards · unique, sized, shortest first");
const overview=partition(atlas.sites,12,null);
for(const [name,n] of [["Минд",10],["Галикарнас",10],["Педаса",5],["Термера",14]])
  assert.equal(overview.groups.find(g=>g.rule.name.ru===name)?.sites.length,n);
assert.equal(new Set(atlas.sites.map(s=>s.coords.join(","))).size,ids.size,"Duplicate coordinates");
assert.equal(new Set(atlas.sites.map(s=>s.name.ru)).size,ids.size,"Duplicate names");
console.log("Named groups · 10 zooms, every era, selection, images and article links OK");

// Check all publication surfaces offline, including page anchors and access before clicking.
const publications=vm.runInContext("BODRUM_PUBLICATIONS",context);
const publicationLinks=new Set([
  ...atlas.reading.map(r=>r[2]),
  ...atlas.sites.flatMap(site=>[...site.bibliography,...site.links].map(r=>r.url)),
  ...Object.values(guide.resources).flat().map(r=>r[2])
]);
const locked=new Set();
for(const url of publicationLinks) {
  for(const ru of [true,false]) {
    const {kind,label}=publications.describe(url,ru);
    checkText(label);
    if(kind==="locked") {
      assert(url.includes("cambridge.org/") && url.includes("/abs/"));
      assert(label.includes(ru?"Закрыто":"Restricted"));
      locked.add(url);
    }
    if(/\.pdf\b|\/download\/article-file\//i.test(url)) assert.equal(kind,"pdf",url);
    if(kind==="pdf") {
      const file=guide.papers.get(publications.baseUrl(url));
      assert(label.includes(guide.sizeLabel(file.bytes,ru)) && label.includes(new URL(url).hostname.replace(/^www\./,"")));
      assert(Number.isInteger(file.pages) && file.pages>0);
      assert.match(file.sha256,/^[a-f0-9]{64}$/);
      const rights=publications.rightsInfo(file,ru);
      checkText(rights.label);
      if(rights.url) checkUrl(rights.url);
    }
  }
}
assert.equal(locked.size,3);
assert.equal(publications.describe("https://doi.org/10.1017/S0066154623000042",true).kind,"open");
assert.equal(publications.describe("https://www.academia.edu/42482721",true).kind,"account");
assert.equal(publications.describe("https://doi.org/10.0000/unverified",true).kind,"web");
assert.equal(new Set([...guide.papers.values()].map(f=>f.sha256)).size,guide.papers.size);
console.log("Access ·",locked.size,"restricted editions · bilingual PDF, rights and source labels OK");
for (const [article,pdf] of publications.journalFiles) {
  assert(sources.includes(article),article);
  assert(guide.papers.has(pdf),pdf);
  for(const ru of [true,false]) assert(publications.describe(article,ru).label.includes(guide.sizeLabel(guide.papers.get(pdf).bytes,ru)));
}
for(const url of publicationLinks) {
  const page=url.match(/#page=(\d+)$/);
  const file=guide.papers.get(publications.baseUrl(url));
  if(file && page) assert(+page[1]>=1 && +page[1]<=file.pages,url);
}
