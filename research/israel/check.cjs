// Run with Node 18+ from any directory. Read-only, no dependencies or network.
// Tests the shipped data, pure UI fragments and chronology. Leaflet needs a browser.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const read = f => fs.readFileSync(path.resolve(__dirname, '../..', f), 'utf8');
const source = ['engine/map.js','engine/card.js','engine/publications/runtime.js','periods.js','data.js','sites-data.js','regions/israel/caesarea.js','regions/israel/sharon.js','regions/israel/bibliography.js','regions/israel/akko.js','regions/israel/beersheba.js','regions/israel/records.js','regions/israel/catalog.js','regions/israel/cards.js','regions/israel/explore.js','regions/israel/guide.js','regions/israel/browse.js'].map(read).join('\n');
function execute(lang, code, globals = {}) {
  const ctx = vm.createContext({ URL,URLSearchParams,VRNav:{getLang:()=>lang},localStorage:{getItem:()=>lang}, window:{VRNav:{getLang:()=>lang},addEventListener(){}}, location:{hash:''}, ...globals });
  const run = s => vm.runInContext(s,ctx,{timeout:3000});
  run(source); run(code);
  return run;
}
const rows = execute('ru','')('({ villas:SITES, sites:ARCH_SITES, periods:PERIODS })');
const {villas,sites,periods} = rows;
const ids = list => list.map(s=>s.id);
const same = (x,y) => String(x.coords) === String(y.coords);
const meters = ([lat,lon],[y,x]) => Math.round(111195*Math.hypot(lat-y,(lon-x)*Math.cos((lat+y)*Math.PI/360)));
const report = {collections:{},crosswalk:[],timeline:[],regressions:[],rendered:0};
function part(file, start, end) {
  const s = file.indexOf(start), e = file.indexOf(end,s+1);
  assert(s>=0 && e>s,'Update extraction for '+start);
  return file.slice(s,e);
}
function checkMap(group, js, arch) {
  const data = rows[group], src=read(js);
  assert.equal(new Set(ids(data)).size,data.length);
  const links=data.flatMap(s=>s.links);
  for(const l of links) assert(['http:','https:'].includes(new URL(l.url).protocol));
  for(const s of data) {
    assert(s.coords.length===2 && s.coords.every((n,i)=>Number.isFinite(n)&&Math.abs(n)<=[90,180][i]));
    if (arch) {
      assert(s.periods.includes(s.mainPeriod),s.id);
      assert(s.periods.every(p=>ids(periods).includes(p)),s.id);
    } else if (s.view===null) assert.equal(s.subtype,'probable-villa');
    else assert(Number.isInteger(s.view) && s.view>=1 && s.view<=5,s.id);
  }
  const info = report.collections[group] = {
    rows:data.length, links:links.length,
    wikiOnly:ids(data.filter(s=>!s.id.startsWith('caesarea-') && s.links.length && s.links.every(l=>new URL(l.url).hostname.endsWith('.wikipedia.org')))),
    missingImage:ids(data.filter(s=>!s.imageFile)), wb:data.filter(s=>s.region==='west_bank').length,
    sameCoords:ids(data.filter((s,i)=>data.slice(0,i).some(t=>same(s,t)))),
    unesco:data.filter(s=>s.unesco||s.unescoTentative).length,search:{}
  };
  const code = src.slice(0,src.indexOf('/* ---------- map ---------- */'))+
    (arch?'':part(src,'function shapeOf(', 'function makeMarker('))+
    part(src,'/* ---------- popup ---------- */','/* ---------- selection')+
    part(src,'function visibleSites(', 'function applyFilters(');
  for (const lang of ['ru','en']) {
    const run=execute(lang,code,{atlas:{isResearch:()=>false}});
    assert.equal(run('visibleSites().length'),data.length);
    const markup=run('visibleSites().map(popupHtml)');
    markup.forEach((html,i)=>{
      const item=data[i];
      assert(html.includes('popup-title') && html.includes(run('esc('+JSON.stringify(item.name[lang])+')')),item.id);
      assert(!html.includes('undefined')&&!html.includes('NaN'),item.id);
      assert.equal(html.includes('popup-warn'),item.region==='west_bank');
      assert.equal(html.includes('<img '),Boolean(item.imageFile));
      for(const link of item.links) if (!/^(caesarea|apollonia)-/.test(item.id) || !link.url.includes('parks.org.il'))
        assert(html.includes(run('esc('+JSON.stringify(link.url)+')')),item.id);
      assert(!html.includes('navigate=yes') && !html.includes('/maps/dir/'));
      for(const [,href] of html.matchAll(/href="([^"]+)"/g)) {
        if(href.startsWith("data:application/x-research-info-systems;charset=utf-8,")){
          assert(html.includes('download="'+item.id+'.ris" href="'+href+'"'),item.id);
          assert.match(decodeURIComponent(href.split(",")[1]),/^TY  - /);
          continue;
        }
        assert.equal(new URL(href.replaceAll('&amp;','&'),'https://villae-romanae.com/').protocol,'https:',item.id);
      }
      if (item.id.startsWith('caesarea-') && item.id!=='caesarea-lower-aqueduct') {
        assert(html.includes('il-credit')&&(html.includes('il-source')||html.includes('il-pdf')),item.id);
        assert(html.includes('data-il-content="research"'),item.id);
      }
      if(!arch && item.view===null)assert(!html.replace(/<[^>]*>/g,"").includes('/5') && !html.includes('null'),item.id);
      if(run('IL_SHARON.places.some(p=>p.id==='+JSON.stringify(item.id)+')')){
        const p=run('IL.byId.get('+JSON.stringify(item.id)+')');
        if(p.section!=="caesarea"){
          assert(!html.includes('Caesarea%20National'),item.id);
          for(const [,target] of html.matchAll(/sites\.html#site=(caesarea-[a-z-]+)/g)){
            assert.equal(p.section,"waterworks");
            assert.equal(target,p.related);
            assert(["caesarea-high-aqueduct","caesarea-lower-aqueduct"].includes(target));
          }
        }
        if(p.approx || ['restricted','sea','excavation','unknown'].includes(p.accessKind))
          assert(!html.includes('www.google.com/maps') && !html.includes('waze.com'),item.id);
        assert(html.includes('il-source') && (p.photo || p.media || p.figures?.length),item.id);
        if(p.tentative)assert(html.includes('tentativelists/1491/'),item.id);
      }
      report.rendered++;
    });
    assert.equal(run('state.unescoOnly=true; visibleSites().length'),info.unesco);
    assert.equal(run('state.unescoOnly=false; state.westBank=false; visibleSites().length'),data.length-info.wb);
    run('state.westBank=true');
    if(lang==='ru') for (const q of ['Кесария','Кейсария','קיסריה','Caesarea']) {
      info.search[q]=run('state.q='+JSON.stringify(q)+'; visibleSites().map(s=>s.id)');
    }
    if(lang==='ru') for (const matches of Object.values(info.search)){
      assert.equal(matches.length,arch?14:3);
      assert(matches.every(id=>id.startsWith('caesarea-')));
    }
    run("state.q=''");
    if (arch) {
      for(const [zone,n] of Object.entries({sharon:102,akko:7,beersheba:7,apollonia:13,poleg:4,netanya:9,hefer:8,hadera:15,caesarea:14,east:36,waterworks:5,"kfar-saba":6,ibreika:18})){
        assert.equal(run('ARCH_SITES.filter(s=>IL.inZone(s,'+JSON.stringify(zone)+')).length'),n,zone);
        assert.equal(run('state.areaHash="#'+zone+'";visibleSites().length'),data.length,zone);
      }
      run('state.areaHash=""');
      for(const [term,n] of Object.entries({'Апполония':13,'Шарон':102,'Беэр-Шева':7,'Беер Шева':7,'באר שבע':7,'Beersheba':7,'Beer Sheva':7,'بئر السبع':7,'A-8103':1,'A-6264':1,'Акко':7,'Akko':7,'עכו':7,'Acre':7,'عكا':7,'A-8104':1,'A-7387':1,'A-295':0,'A-6829':1,'10.69704/jhaesi.116.2004.26387':1,'Netanya':9,'Нетанья':9,'נתניה':9,'Арсуф':13,'Хадера':15,'Eastern Sharon':36,'Долина Хефер':8,'עמק חפר':8,'Water for Caesarea':5,'Вода Кесарии':5,'Кфар-Йона':2,'כפר יונה':2,'A-4850':1,'2/1961':1,'HERACL':1,'Heracles':1,'A-6056':1,'A-5561':1,'Кфар-Сава':6,'Кфар Саба':6,'Kfar Saba':6,'Kefar Sava':6,'כפר סבא':6,'Тнувот':1,'בני דרור':1,'A-3425':1,'A-3503':1,'A-3513':1,'A-8747':1,'Ибрейка':18,'Kh. Ibreika':18,'אבריכה':18,'A-7497':4,'A-8255':3,'A-4093':1,'1472-2013':1,'A-2178':1,'B-255':1,'B255/2002':1,'A 8255':3,'A-5123':1,'A-4201':1,'A-8000':1,'A-8215':9,'J9':1,'T30':1,'A-8338':2})){
        assert.equal(run('state.q='+JSON.stringify(term)+';visibleSites().length'),n,term);
      }
      run('state.q=""');
      for(const s of data) for(const hash of ['#'+s.id,'#site='+s.id]) {
        assert.equal(run('ILBrowse.read(new URL("https://atlas.test/"+'+JSON.stringify(hash)+'),true,ARCH_SITES).id'),s.id);
      }
      for(const p of periods) {
        const n=run('Object.assign(state,ILBrowse.read(new URL("https://atlas.test/#period='+p.id+'"),true,ARCH_SITES).values);visibleSites().length');
        assert.equal(n,data.filter(s=>s.periods.includes(p.id)).length);
      }
    } else {
      for(const level of [1,2,3,4,5]) assert.equal(run('state.minView='+level+';visibleSites().length'),data.filter(s=>s.view>=level).length);
    }
    if (lang==='ru') {
      run("location.hash='#%E0%A4%A'");
      try {run('ILBrowse.read(new URL("https://atlas.test/"+location.hash),'+arch+','+(arch?'ARCH_SITES':'SITES')+')')}
      catch(e){if(e.name!=='URIError') throw e; report.regressions.push(js+' malformed hash: URIError')}
    }
  }
}
for (const file of ["index.html","villas.html","sites.html","app.js","sites.js","regions/israel/map.js","regions/israel/map.css"])
  assert(!read(file).includes("il-region"),file+" should not use an area selector");
checkMap('villas','app.js',false);
checkMap('sites','sites.js',true);
// The atlas home is independent of Leaflet. Only legacy deep links open a villa.
const landing=read("index.html");
assert(landing.includes('data-page="atlas"')&&!landing.includes('src="app.js'));
assert(landing.includes('href="sites.html#visit"') && landing.includes('href="villas.html"'));
assert(read("villas.html").includes('src="app.js'));
const legacy=read("regions/israel/atlas.js");
const dest=vm.runInNewContext(part(legacy,"const oldVillas","  function follow")+"\ndestination");
for(const v of villas)assert.equal(dest("#"+v.id),"villas.html");
for(const h of ["","#","#%E0%A4%A","#not-a-place"])assert.equal(dest(h),"");
for(const h of ["#site=netanya-mosaic","#period=roman","#netanya","#waterworks","#hefer","#kfar-saba","#visit"])assert.equal(dest(h),"sites.html");
const guide=execute("ru","")("({ILGuide,ILExplore,IL})");
const {ILGuide:g,ILExplore:ex}=guide;
assert.deepEqual(Array.from(ex.ids).sort(),Array.from(ids(sites.filter(s=>guide.IL.inZone(s,"netanya")))).sort());
for(const s of sites){
  const row=g.entry(s);
  assert(row.type.length>0,s.id+" missing topic");
  for(const k of Object.keys(g.labels)){
    for(const label of [].concat(row[k]))assert(g.labels[k][label].every(Boolean),s.id);
  }
  if(row.access==="visit"){
    const regional=guide.IL.byId.get(s.id);
    assert(s.region!=="west_bank" && (regional?["telPark","mound","park","apPark","display","garden","reserve"].includes(regional.accessKind):s.access?.ru),s.id);
  }
}
for(const [key,labels] of Object.entries(g.labels)){
  const covered=new Set();
  for(const value of Object.keys(labels)){
    const matching=sites.filter(s=>g.accepts(s,{...g.defaults(),[key]:value}));
    assert(matching.length,key+" "+value);
    for(const s of matching)covered.add(s.id);
  }
  assert.equal(covered.size,sites.length);
}
assert.equal(sites.filter(s=>g.entry(s).access==="visit").length,54);
assert.deepEqual(Array.from(ids(sites.filter(s=>guide.IL.inZone(s,"netanya") && g.accepts(s,{access:"visit",type:"mosaic",level:"local"})))),["netanya-mosaic"]);
for(const scale of [100,1000,10000]){
  const pins=ex.groups(sites,([y,x])=>({x:x*scale,y:y*scale}),36);
  assert.deepEqual(Array.from(pins).flatMap(p=>Array.from(p.sites,s=>s.id)).sort(),Array.from(ids(sites)).sort());
}
for (const a of villas) for(const b of sites) if(same(a,b)||a.id===b.id) {
  report.crosswalk.push({villa:a.id,site:b.id,meters:meters(a.coords,b.coords),sameId:a.id===b.id,sameCoords:same(a,b)});
}
for (const lang of ['ru','en']) {
  const elements={}, articles=[];
  const {settings}=require('../../engine/localization.cjs');
  const locales=settings(require('../../regions/profiles.json').israel);
  const document={documentElement:{},body:{dataset:{locales}},getElementById:id=>elements[id]??={appendChild:el=>articles.push(el)},
    createElement:()=>({style:{setProperty(){}}})};
  const run=execute(lang,read('engine/localization.js')+'\n'+read('engine/timeline.js')+'\n'+read('regions/israel/timeline-index.js')+'\n'+read('timeline.js'),{document});
  assert.equal(articles.length,periods.length);
  if(/пятнадцать тысячелетий|fifteen millennia/i.test(elements['tl-intro'].textContent)&&periods[0].start < -15000)
    report.regressions.push('timeline intro '+lang+' vs '+periods[0].start);
  for(const [i,p] of periods.entries()){
    const html=articles[i].innerHTML;
    assert(html.includes('#period='+p.id));
    const main=sites.filter(s=>s.mainPeriod===p.id);
    const shown=Array.from(html.matchAll(/#site=([\w-]+)/g),m=>m[1]);
    assert.equal(shown.length,Math.min(main.length,run('StrataTimeline.defaultLimit')));
    assert(shown.every(id=>ids(main).includes(id)));
    const map=sites.filter(s=>s.periods.includes(p.id)).length;
    assert(html.includes(' · '+map+' →'),p.id);
    if(lang==='ru') report.timeline.push({period:p.id,main:main.length,shown:shown.length,map});
  }
}
const run = execute('ru','');
const audit=require('./audit.cjs');
const snapshot=()=>execute('ru','')('({IL,ILRecords,ILGuide,ARCH_SITES,IL_CAESAREA,IL_SHARON,IL_AKKO,IL_BEERSHEBA})');
const catalogue=snapshot();
report.audit=audit(catalogue);
const {IL:atlas}=catalogue;
const card=id=>atlas.byId.get(id);
const bs=catalogue.IL_BEERSHEBA;
assert.equal(bs.places.length,7);
assert.equal(bs.papers.length,13);
assert.equal(bs.papers.filter(k=>bs.sources[k].doi).length,12);
assert.equal(new Set(bs.papers.map(k=>bs.sources[k].doi||bs.sources[k].url)).size,13);
assert.equal(bs.places.flatMap(p=>p.figures).length,18);
assert.equal(bs.sources.bsOger.figures.length,3);
assert.equal(bs.sources.bsOger.authors.at(-1),"Filin, Anna");
assert(!bs.sources.bsHankin.authors.some(a=>a.includes("Filin")));
assert.equal(dest("#beersheba"),"sites.html");
assert.deepEqual(Array.from(bs.places.filter(p=>g.entry(p).access==="visit"),p=>p.id),["tel-beer-sheva"]);
assert.equal(atlas.heritage(sites.find(p=>p.id==="tel-beer-sheva")).id,1108);
for(const p of bs.places){
  assert(atlas.inZone(p,"beersheba")&&!atlas.inZone(p,"sharon")&&!atlas.inZone(p,"akko"),p.id);
  assert.equal(sites.filter(s=>s.id===p.id&&s.region==="south").length,1);
  assert(p.approx && p.locator.grid.length===2 && p.evidence.length>=2 && (p.photo || p.figures.length>=2),p.id);
  assert(p.coords[0]>31.23 && p.coords[0]<31.25 && p.coords[1]>34.79 && p.coords[1]<34.85,p.id);
  assert(p.references.length>=2 && p.references.some(([k])=>bs.sources[k].url===p.locator.url),p.id);
  assert(!villas.some(v=>v.id===p.id));
}
for(const k of bs.papers){
  const s=bs.sources[k];
  assert(s.citation && s.workTitle && s.authors.length && s.journal && s.year && s.read.ru && s.read.en,k);
  assert(bs.places.some(p=>p.references.some(([id])=>id===k)),k);
}
assert(!g.entry(card("bs-market")).type.includes("mosaic"));
assert.deepEqual(Array.from(sites.filter(s=>atlas.matches(s,"Anna Filin")),s=>s.id),["bs-hankin"]);
const ak=catalogue.IL_AKKO;
assert.equal(ak.places.length,7);
assert.equal(ak.papers.length,14);
assert.equal(ak.places.flatMap(s=>s.figures).length,19);
assert.equal(new Set(ak.papers.map(k=>ak.sources[k].doi||ak.sources[k].url)).size,14);
assert(landing.includes('class="akko-entry" href="akko.html"'));
for(const p of ak.places){
  assert(atlas.inZone(p,"akko")&&!atlas.inZone(p,"sharon"));
  assert(p.coords[0]>32.91 && p.coords[0]<32.94 && p.coords[1]>35.06 && p.coords[1]<35.1,p.id);
  assert(p.approx && p.locator.grid.length===2 && p.evidence.length>=2 && p.figures.length>=2,p.id);
  assert(p.references.length>=2 && p.references.some(([k])=>ak.sources[k].url===p.locator.url),p.id);
  for(const f of p.figures)assert(f.ru&&f.en&&new URL(f.url).hostname==="hadashot.iaa.org.il");
}
for(const k of ak.papers){
  const s=ak.sources[k];
  assert(s.citation && s.workTitle && s.authors.length && s.journal && s.year && s.read.ru && s.read.en,k);
  if(s.category!=="archive")assert(/^10\.\d{4,9}\//.test(s.doi),k);
  assert(ak.places.some(p=>p.references.some(([id])=>id===k)),k);
}
assert.deepEqual(Array.from(ak.places.filter(p=>g.entry(p).access==="visit"),p=>p.id),["akko-tel"]);
assert.equal(g.entry(card("akko-quay")).access,"sea");
const shared=id=>Array.from(atlas.citedTogether(card(id)).keys(),s=>s.id).sort();
assert.deepEqual(shared('eyal-bronze-a'),['eyal-bronze-d','ibreika-east-b','ibreika-east-c']);
assert.deepEqual(shared('kfar-saba-weight'),['en-nabi-yamin-coins','kfar-saba-eshkol']);
assert.deepEqual(shared('netanya-mosaic'),[]);
assert.deepEqual(Array.from(atlas.works(card("tel-ifshar"))),["nhef"]);
assert.equal(atlas.works(card("ibreika-villa")).length,2);
assert.equal(card("ibreika-villa").references.length,3);
for(const [q,n] of Object.entries({"A-821":0,"A821":0,"A-825":0,"B-255":1,"A-255":0,
  "a‑8215":9,"A-8215 C5":2,"A-7497":4,"10.1371/journal.pone.0267672":1,"A-3425":1,"A-3503":1,"A-3513":1})){
  assert.equal(sites.filter(s=>atlas.matches(s,q)).length,n,q);
}
assert.equal(sites.filter(s=>g.entry(s).type.includes("mosaic")).length,33);
for(const id of ["kfar-saba-garden","kfar-yona-fire","umm-khalid-quarry"])
  assert(!g.entry(sites.find(s=>s.id===id)).type.includes("mosaic"),id+" replica or loose fragments");
const changed=snapshot();
changed.IL.byId.get("ibreika-wine").accessKind="park";
const edited=changed.ILGuide.entry(changed.ARCH_SITES.find(s=>s.id==="ibreika-wine"));
assert.equal(edited.access,"visit");
assert.equal(edited.level,"detail","access must not promote a record");
// Negative cases run against independent in-memory copies, never production data.
for(const [error,breakIt] of [
  [/classification duplicate/,c=>c.ILRecords.rows.push(c.ILRecords.rows[0])],
  [/scope\/level/,c=>c.ILRecords.byId.get("netanya-mosaic").level=null],
  [/missing or unknown tag/,c=>c.ILRecords.byId.get("netanya-mosaic").type=[]],
  [/invalid link/,c=>c.IL.byId.get("netanya-mosaic").related="unknown"],
  [/unreferenced claim/,c=>c.IL.byId.get("netanya-mosaic").evidence[0].sources=["jal"]],
  [/ambiguous excavation/,c=>c.IL.byId.get("ibreika-store").locator.number="A-8215 · C5"]
]){
  const copy=snapshot();
  breakIt(copy);
  assert.throws(()=>audit(copy),error);
}

/* A Leaflet pane may have no intrinsic width. The previous wrapping rule
   reduced every Russian label to a single letter per line on Android. */
const labelRule=read('regions/israel/map.css').match(/#map \.leaflet-tooltip\.map-label\s*\{([^}]+)\}/)?.[1]||'';
for(const rule of ['width:max-content','white-space:nowrap','overflow-wrap:normal','word-break:normal'])
  assert(labelRule.includes(rule),rule);
const sandbox={IL:run('IL'),document:{getElementById:()=>null}};
const labelMap=vm.runInNewContext(read('regions/israel/map.js')+'\nILMap',sandbox);
// A search hides the related marker. Refreshing the list replaces the popup
// content and Leaflet can no longer recognise the detached link as a popup click.
function filteredJump(zone,term,from,to){
  const controls={search:{value:term},"f-unesco":{}};
  const link={dataset:{ilId:to}};
  const popup={options:{},isOpen:()=>false,getElement:()=>({
    querySelector:()=>null,querySelectorAll:q=>q==="[data-il-id]"?[link]:[]
  })};
  const context={IL:sandbox.IL,PERIODS:periods,
    ILExplore:{setup:()=>({attach(){}})}, ILGuide:{defaults:()=>({})}, L:{layerGroup:()=>({addTo(){}})},
    document:{getElementById:id=>controls[id]},
    window:{matchMedia:()=>({matches:false,addEventListener(){}})}};
  const mapUI=vm.runInNewContext(read("regions/israel/map.js")+"\nILMap",context);
  const state={areaHash:"#"+zone,q:term};
  const map={getContainer:()=>({classList:{toggle(){},remove(){}}}),createPane:()=>({classList:{add(){}}}),on(){}};
  const events=[];
  const visible=()=>sites.filter(s=>context.IL.matches(s,state.q));
  const atlas=mapUI.install({map,data:sites,state,arch:true,markers:Object.fromEntries(sites.map(s=>[s.id,{on(){},getPopup:()=>popup}])),
    visible,refresh:()=>events.push("refresh"),select:id=>events.push(id)});
  assert.deepEqual(Array.from(visible(),s=>s.id),[from]);
  atlas.attach(from);
  link.onclick({preventDefault:()=>events.push("prevent"),stopPropagation:()=>events.push("stop")});
  assert.deepEqual(events,["prevent","stop","refresh",to]);
  assert.equal(controls.search.value,"");
  assert.equal(state.areaHash,"#"+zone);
  assert.equal(visible().length,sites.length);
  assert(visible().some(s=>s.id===to));
}
filteredJump("netanya","A-4093","kiryat-nordau","netanya-mosaic");
filteredJump("ibreika","B-255","ibreika-dinars","ibreika-press-bed");
const sample=sites.filter(s=>['caesarea-maritima','apollonia-arsuf','netanya-anchors','netanya-iron-anchors'].includes(s.id));
function labelScenario(width,lang){
  const positions={
    "caesarea-maritima":{x:width-32,y:120},"apollonia-arsuf":{x:30,y:355},
    "netanya-anchors":{x:120,y:210},"netanya-iron-anchors":{x:132,y:218}
  };
  const rectByCoords=new Map(sample.map(s=>[s.coords,positions[s.id]]));
  const elements={},markerSet={};
  for(const site of sample){
    const el=elements[site.id]={style:{},classList:{contains:k=>k==='map-label'},
      getBoundingClientRect(){return {width:Math.min(this.textContent.length*8,width*.44),height:16}}};
    markerSet[site.id]={getTooltip:()=>({getElement:()=>el})};
  }
  const map={
    getZoom:()=>10,latLngToContainerPoint:c=>rectByCoords.get(c),
    getContainer:()=>({getBoundingClientRect:()=>({top:0,left:0,bottom:520,right:width}),querySelectorAll:()=>[]})
  };
  const draw=()=>labelMap.labels(map,lang,sample,markerSet,{hasLayer:()=>true},null,()=>1);
  draw();
  assert.equal(elements['caesarea-maritima'].textContent,lang==='ru'?'Кесария':'Caesarea');
  assert.equal(elements['apollonia-arsuf'].textContent,lang==='ru'?'Аполлония':'Apollonia');
  assert.equal(elements['caesarea-maritima'].style.visibility,'visible');
  assert.equal(elements['apollonia-arsuf'].style.visibility,'visible');
  assert(parseFloat(elements['caesarea-maritima'].style.marginLeft)<0);
  assert.equal(elements['apollonia-arsuf'].style.marginLeft,'0px');
  const boxes=[];
  for(const [id,el] of Object.entries(elements)){
    if(el.style.visibility!=='visible')continue;
    const {x,y}=positions[id],l=x+labelMap.labelGap+parseFloat(el.style.marginLeft),r=l+el.getBoundingClientRect().width;
    assert(l>=0 && r<=width,id);
    assert(boxes.every(b=>Math.abs(b.y-y)>16 || r<b.l || l>b.r),id);
    assert(Object.values(positions).every(p=>Math.abs(p.y-y)>18 || r<p.x-10 || l>p.x+10),id);
    boxes.push({l,r,y});
  }
  positions['caesarea-maritima'].x=20;map.getZoom=()=>16;
  draw();
  assert.equal(elements['caesarea-maritima'].style.marginLeft,'0px');
  assert.equal(elements['caesarea-maritima'].textContent,sample.find(s=>s.id==='caesarea-maritima').name[lang]);
}
for(const width of [320,354,360,390,430,1280])for(const lang of ['ru','en'])labelScenario(width,lang);
const coast=run("IL_SHARON");
assert.equal(coast.places.length,89);
for(const p of coast.places){
  assert(p.coords[0]>32.14 && p.coords[0]<(p.section==="waterworks"?32.55:32.52) && p.coords[1]>34.80 && p.coords[1]<34.99,p.id);
  assert(p.references.length && p.references.every(([id,,n])=>{
    const src=coast.sources[id];
    return src && new URL(src.url).protocol==='https:' && (src.access!=='pdf'||Number.isInteger(n)&&n>0);
  }),p.id);
  assert(!p.media || coast.sources[p.media],p.id);
  assert.equal(new URL(p.locator.url).protocol,'https:',p.id);
  if(p.photo)assert(p.photo.author && p.photo.license && new URL(p.photo.url).hostname==='commons.wikimedia.org');
  for(const id of [p.parent,p.related,p.overview].filter(Boolean))
    assert(run("IL.inZone({id:"+JSON.stringify(id)+"},"+JSON.stringify(p.section)+")"),p.id);
  for(const fig of p.figures||[]){
    const url=new URL(fig.url);
    assert(fig.ru && fig.en && url.hostname==="hadashot.iaa.org.il" && url.pathname.endsWith("-"+fig.n+".jpg"),p.id);
  }
  if(["plan","overlay"].includes(p.locator.method)) assert(p.approx && p.sector && p.locator.grid && p.figures.length,p.id);
  assert(sites.some(s=>s.id===p.id && same(s,p)),p.id);
}
assert.equal(new Set(coast.places.map(p=>String(p.coords))).size,coast.places.length);
for(const [z,n] of [[9,2],[15,2],[16,12],[17,12]])
  assert.equal(run('IL.displayed(ARCH_SITES.filter(s=>IL.inZone(s,"apollonia")),'+z+',null).length'),n);
assert.equal(run('IL.displayed(ARCH_SITES.filter(s=>s.id==="apollonia-w"),9,null).length'),1);
assert.equal(run('ARCH_SITES.filter(s=>IL.inZone(s,"apollonia") && s.unesco).length'),2);
assert.equal(periods.at(-1).id,"early-islamic");
assert.equal(periods.at(-1).end,1000);
assert(periods.every(p=>p.end<=1000));
const late=/крестонос|османск|мамлюк|crusader|ottoman|mamluk|medieval|средневек|1099|1917/i;
for(const p of [...villas,...sites,...coast.places,...run('IL_BEERSHEBA.places'),...run('IL_AKKO.places'),...run('IL_CAESAREA.places')]){
  const {name,period,periodText,desc,detail,highlight,viewNote,evidence}=p;
  assert(!late.test(JSON.stringify({name,period,periodText,desc,detail,highlight,viewNote,evidence})),p.id);
}
for(const id of ["arsuf-citadel","arsuf-east-gate","bayyarat-hannun","umm-khalid","horvat-samara","heftziba-farm"])
  assert(![...villas,...sites].some(p=>p.id===id),id);
for(const [z,n] of [[10,1],[17,1],[18,7],[19,7]])
  assert.equal(run('IL.displayed(ARCH_SITES.filter(s=>IL.byId.get(s.id)?.locator?.number.startsWith("A-6253")),'+z+',null).length'),n);
for(const [id,count] of [["hadera-press",7],["apollonia-arsuf",11],["apollonia-w",11],["hadera-floors",7],["ibreika-villa",7],["ibreika-oil",7],["bet-eliezer-pool",2],["ibreika-pebbles",3],["ibreika-east-b",2],["eyal-bronze-a",2]]){
  const markup=run('ILCards.card(ARCH_SITES.find(s=>s.id==='+JSON.stringify(id)+'),"ru",true,{},"",true)');
  const plan=markup.split('class="il-near il-plan"')[1].split("</svg>")[0];
  const dots=Array.from(plan.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="(\d+)"/g),m=>m.slice(1).map(Number));
  assert.equal(dots.length,count,id);
  assert(Number(markup.match(/v6h(\d+)v-6/)[1])<=155,id+" scale overflow");
  if(run('IL.byId.get('+JSON.stringify(id)+').locator.method')==='overlay')assert(markup.includes("рис. 1 и 3"));

  for(const [i,[x,y,r]] of dots.entries())for(const [a,b,t] of dots.slice(0,i))
    assert(Math.hypot(x-a,y-b)>=r+t+2,id+' sketch has overlapping targets');
  assert(markup.includes("il-figure"),id);
}
for(const term of ["I8202","A-7328","A-6253","L113","A-6826"])
  assert(run("ARCH_SITES.some(s=>IL.matches(s,"+JSON.stringify(term)+"))"),term);
assert.equal(sites.length,162);
assert.equal(villas.length,42);
assert(!villas.some(s=>s.id==="tel-afar-basilica"));
assert.equal(villas.find(s=>s.id==="ibreika-villa").subtype,"probable-villa");
const ibreika=run('ARCH_SITES.filter(s=>IL.inZone(s,"ibreika"))');
assert(ibreika.every(s=>s.id.startsWith("ibreika-")&&sandbox.IL.inZone(s,"east")));
assert.equal(ibreika.filter(s=>sandbox.IL.matches(s,"A-7497")).length,2);
assert.equal(ibreika.filter(s=>s.periods.includes("paleolithic")).length,2);
assert.equal(ibreika.filter(s=>s.periods.includes("early-islamic")).length,1);
assert.equal(ibreika.filter(s=>s.periods.includes("bronze-early")).length,0);
for(const id of ["eyal-bronze-a","eyal-bronze-d"]){
  assert(sandbox.IL.inZone({id},"east")&&!sandbox.IL.inZone({id},"ibreika"));
}
// Check the visible home totals against the actual catalogue in both languages.
const total=sites.length, sharon=sites.filter(s=>sandbox.IL.inZone(s,"sharon")).length;
const noun={one:"карточка",few:"карточки",many:"карточек"}[new Intl.PluralRules("ru").select(total)];
assert(landing.includes(total+" entries · "+periods.length+" eras")&&landing.includes(total+" "+noun+" · "+periods.length+" эпох"));
assert(landing.includes("All "+sharon+" entries")&&landing.includes("Все "+sharon+" карточки"));
const il08=new Set(["tandam","jisrpipe","orpool","kyfire","kyolive","yanuv","ganh","ishqaf","maab","mikroad"]);
const northern=coast.places.filter(p=>il08.has(p.references[0][0]));
assert.equal(northern.length,10);
assert.equal(northern.flatMap(p=>p.figures||[]).length,28);
assert.equal(new Set(northern.map(p=>p.references[0][0])).size,10);
for(const p of northern){
  const site=sites.find(s=>s.id===p.id), dam=p.id==="taninim-dam";
  assert(p.references.every(([key])=>coast.sources[key].citation));
  assert.equal(g.entry(site).access,dam?"visit":"study",p.id);
  assert(!p.villa && g.entry(site).type.length,p.id);
  if(!dam)assert(p.approx && p.locator.grid && p.figures.length,p.id);
  for(const lang of ["ru","en"]){
    const html=run('ILCards.card(ARCH_SITES.find(s=>s.id==='+JSON.stringify(p.id)+'),'+JSON.stringify(lang)+',true,{},"",true)');
    assert(!html.includes("google.com/maps"),p.id);
    if(dam)assert(html.includes("parks.org.il") && html.includes("CC BY-SA 4.0") && html.includes("caesarea-lower-aqueduct"));
    else assert(html.includes(p.locator.grid.join(" / ")),p.id);
  }
}
assert.equal(g.accessLabel(sites.find(s=>s.id==="yanuv-winepress"),"ru"),"Только в архиве");
assert(sites.filter(s=>sandbox.IL.inZone(s,"waterworks")).every(s=>g.entry(s).type.includes("water")));
assert.equal(sites.filter(s=>sandbox.IL.inZone(s,"waterworks") && sandbox.IL.inZone(s,"caesarea")).length,2);
const il07=new Set(["kspark","dror","shevah","nyamin","matan","kseast","ksmor","qedumim"]);
const batch=coast.places.filter(p=>il07.has(p.references[0][0]));
assert.equal(batch.length,10);
assert.equal(batch.flatMap(p=>p.figures||[]).length,23);
for(const p of batch){
  const site=sites.find(s=>s.id===p.id), visit=p.id==="kfar-saba-garden";
  assert.equal(g.entry(site).access,visit?"visit":"study",p.id);
  assert(!p.villa && g.entry(site).type.length,p.id);
  assert(p.references.every(([key])=>coast.sources[key].citation));
  if(!visit)assert(p.approx && p.locator.grid && p.figures.length,p.id);
  for(const lang of ["ru","en"]){
    const html=run('ILCards.card(ARCH_SITES.find(s=>s.id==='+JSON.stringify(p.id)+'),'+JSON.stringify(lang)+',true,{},"",true)');
    assert.equal(html.includes("google.com/maps"),visit,p.id);
    if(visit)assert(html.includes("kfar-saba-museum.org/") && html.includes("23"));
    else assert(html.includes(p.locator.grid.join(" / ")),p.id);
  }
}
const kfar=sites.filter(s=>sandbox.IL.inZone(s,"kfar-saba"));
assert.deepEqual(Array.from(kfar.filter(s=>g.accepts(s,{access:"visit",type:"craft",level:"local"})),s=>s.id),["kfar-saba-garden"]);
assert(!kfar.some(s=>g.entry(s).type.includes("mosaic"))); // A replica at the garden.
assert(g.entry(sites.find(s=>s.id==="tel-shevah-winepress")).type.includes("mosaic"));
const il06 = new Set(["afarch","ibdoor","ibeast","ibwest","ibpit","ibnw","ibyannai","jal"]);
const additions = coast.places.filter(p=>il06.has(p.references[0][0]));
assert.equal(additions.length,13);
for(const p of additions){
  assert(p.approx && p.locator.grid && p.figures.length && !p.villa,p.id);
  assert(p.references.some(([key])=>coast.sources[key].citation),p.id);
  for(const lang of ["ru","en"]){
    const html=run('ILCards.card(ARCH_SITES.find(s=>s.id==='+JSON.stringify(p.id)+'),'+JSON.stringify(lang)+',true,{},"",true)');
    assert.equal(html.includes('data-il-focus="ibreika"'),p.id.startsWith("ibreika-"),p.id);
    assert(html.includes(p.locator.grid.join(" / ")),p.id);
    assert(html.includes(p.locator.catalog+" · "+p.locator.number),p.id);
  }
}
const villaCard=run('ILCards.card(ARCH_SITES.find(s=>s.id==="ibreika-villa"),"ru",true,{},"",true)');
assert(villaCard.includes("#page=8")&&villaCard.includes("#page=31"));
assert.equal(villaCard.split("10.26351/JSRS/30-2/1").length,2);
assert.equal(sites.filter(s=>s.id==="ibreika-villa").length,1);
assert.equal(villas.find(s=>s.id==="ibreika-villa").view,null);
assert.equal(run('IL.displayed(ARCH_SITES.filter(s=>IL.byId.get(s.id)?.mark),14,null).length'),1);
assert.equal(run('IL.displayed(ARCH_SITES.filter(s=>IL.byId.get(s.id)?.mark),17,null).length'),7);
assert.equal(run('IL.displayed(ARCH_SITES.filter(s=>s.id==="ibreika-oil"),9,null).length'),1);
assert.equal(run('IL.sectors(IL.byId.get("bet-eliezer-pool")).length'),2);
assert.equal(run('IL.sectors(IL.byId.get("ibreika-villa")).length'),7);
for (const id of ["netanya-agam-3","apollonia-east"]) {
  const p = coast.places.find(s=>s.id===id);
  assert(p.approx && p.locator.method==="range" && p.figures.length>=7);
}
for (const p of coast.places.filter(s=>s.locator.method==="overlay")){
  assert(p.id.startsWith("ibreika-") && p.mark);
  assert(p.figures.some(f=>f.n===1) && p.figures.some(f=>f.n===3));
}
const d=run("IL_CAESAREA");
assert.equal(d.places.length,13);
for(const src of Object.values(d.sources))assert.equal(new URL(src.url).protocol,'https:');
for(const p of d.places){
  assert.equal(p.parent,p.id===d.hub?null:d.hub);
  assert(p.references.every(([id])=>d.sources[id]));
  assert(p.photo.author && p.photo.license && new URL(p.photo.url).hostname==='commons.wikimedia.org');
  assert(meters(p.coords,d.places[0].coords)<2500);
  for(const row of [...villas,...sites].filter(r=>r.id===p.id))assert(same(row,p));
  assert(sites.some(s=>s.id===p.id));
}
for(const [zoom,n] of [[10,1],[14,1],[15,13],[17,13]]){
  assert.equal(run('IL.displayed(ARCH_SITES,'+zoom+',null).filter(IL.group).length'),n);
}
assert.equal(run('IL.displayed(ARCH_SITES.filter(s=>s.id==="caesarea-synagogue"),9,null).length'),1);
assert.equal(run('IL.displayed(ARCH_SITES,17,IL.hub).filter(IL.group).length'),14);
assert.equal(run('IL.hash("#%E0%A4%A")'),"");
assert.equal(run('IL.heritage(ARCH_SITES.find(s=>s.id===IL.hub)).list'),"tentativelists");
assert.equal(run('SITES.filter(s=>s.unescoTentative).length'),5);
for (const [set,other,arch] of [[sites,villas,true],[villas,sites,false]]) for(const row of set){
  const target=run('IL.counterpart('+JSON.stringify(row.id)+','+arch+')');
  if(target)assert(other.some(s=>s.id===target),target);
}
assert.equal(report.regressions.length,0);
report.sharon={places:coast.places.length+d.places.length,addedSinceIL02:coast.places.length-1,works:Object.values(coast.sources).filter(s=>s.citation).length};
report.pilot={places:d.places.length,works:Object.values(d.sources).filter(s=>s.citation).length};
if(process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
else {
  for(const [k,o] of Object.entries(report.collections)) console.log(k,o.rows,'links',o.links,'only Wikipedia',o.wikiOnly.length,'no photo',o.missingImage.length,'UNESCO incl. tentative',o.unesco,'WB',o.wb,'same coordinates',o.sameCoords.length,'search',o.search);
  console.log('Rendered',report.rendered,'popups. Shared by id',report.crosswalk.filter(s=>s.sameId).length,'by coords',report.crosswalk.filter(s=>s.sameCoords).length);
  console.table(report.timeline);
  const a=report.audit;
  console.log("Subjects",a.totals,"Source links",a.sources,"Distinct works",a.works,
    "Shared records",a.sharedRecords,"Pairs",a.sharedPairs,"Evidence notes",a.notes);
  console.log("Editorial review queue",a.needsDirectResearchSource.length,"Base records",a.baseRecordsWithoutDossier.length);
  console.log('Sharon', report.sharon, 'Caesarea',report.pilot,'Known issues (non-fatal)',report.regressions);
}
