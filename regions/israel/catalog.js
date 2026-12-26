// Maintain the original collections and address formats. A place can feature in both.
const IL = (() => {
  const {hub} = IL_CAESAREA;
  const places = [...IL_CAESAREA.places,...IL_SHARON.places,...IL_AKKO.places,...IL_BEERSHEBA.places];
  const sources = {...IL_CAESAREA.sources,...IL_SHARON.sources,...IL_AKKO.sources,...IL_BEERSHEBA.sources};
  const byId = new Map(places.map(p => [p.id,p]));
  // Index works, not URLs. A shared report is a reading link, never a claim
  // that two records represent the same excavation, site or observation.
  const works=p=>[...new Set(p.references.map(([key])=>ILRecords.work(key)))];
  const readers=new Map();
  for(const p of places)for(const key of works(p)){
    if(!["report","study"].includes(ILRecords.sourceRole.get(key)))continue;
    if(!readers.has(key))readers.set(key,[]);
    readers.get(key).push(p);
  }
  function citedTogether(p){
    const matches=new Map();
    for(const key of works(p))for(const other of readers.get(key)||[]){
      if(other===p)continue;
      if(!matches.has(other))matches.set(other,[]);
      matches.get(other).push(key);
    }
    return matches;
  }
  const zones = {
    beersheba:{ru:"Беэр-Шева",en:"Beersheba",collection:IL_BEERSHEBA,he:"באר שבע",aliases:["Беэр-Шева","Беер-Шева","Беэршева","Беершева","Бээр Шева","Беэр Шеву","Беер Шеву","Beersheba","Beer Sheba","Beer Sheva","Beersheva","Be’er Sheva","Be'er Sheva","Be’er Sheva‘","Be'er Sheva'","באר שבע","بئر السبع"]},
    akko:{collection:IL_AKKO,ru:"Акко",en:"Akko",he:"עכו",aliases:["Акко","Ако","Акка","Акра","Akko","Acco","Acre","Akka","عكا","עכו"]},
    sharon:{ru:"Шарон · побережье и равнина",en:"Sharon · coast and plain",he:"השרון · החוף והמישור",aliases:["Шарон","Sharon","שרון","השרון"]},
    apollonia:{ru:"Аполлония — Арсуф",en:"Apollonia–Arsuf",he:"אפולוניה–ארסוף",aliases:byId.get("apollonia-arsuf").aliases},
    poleg:{ru:"Шфаим, Полег и Эвен-Йехуда",en:"Shefayim, Poleg and Even Yehuda",he:"שפיים, פולג ואבן יהודה",aliases:["Полег","Poleg","פולג"]},
    netanya:{ru:"Нетания",en:"Netanya",he:"נתניה",aliases:["Нетания","Нетанья","Натания","Натанья","Нетании","Netanya","Natanya","נתניה"]},
    east:{ru:"Восточный Шарон",en:"Eastern Sharon",he:"מזרח השרון",aliases:["Восточный Шарон","Eastern Sharon","מזרח השרון"]},
    "kfar-saba":{ru:"Кфар-Сава",en:"Kfar Saba",he:"כפר סבא",aliases:["Кфар-Сава","Кфар-Саба","Кфар-Саве","Кфар-Сабе","Kfar Saba","Kfar Sava","Kefar Saba","Kefar Sava","Kafr Saba","כפר סבא"]},
    ibreika:{ru:"Ибрейка",en:"Ibreika",he:"אבריכה",aliases:["Ибрейка","Ибрика","Хирбат Ибрейка","Хирбет Ибрейка","Ibreika","Khirbat Ibreika","Kh. Ibreika","אבריכה","אבריקה"]},
    waterworks:{ru:"Вода Кесарии",en:"Water for Caesarea",he:"מים לקיסריה",aliases:["Вода Кесарии","Водоснабжение Кесарии","Water for Caesarea","Caesarea waterworks","מפעלי המים של קיסריה"]},
    hefer:{ru:"Долина Хефер",en:"Emek Hefer",he:"עמק חפר",aliases:["Хефер","Долина Хефер","Emek Hefer","עמק חפר"]},
    hadera:{ru:"Хадера",en:"Hadera",he:"חדרה",aliases:["Хадера","Hadera","חדרה"]},
    caesarea:{ru:"Кесария",en:"Caesarea",he:"קיסריה",aliases:byId.get(hub).aliases}
  };
  const collectionKey=key=>zones[key]?.collection?key:"";
  const section = p=>p?.section || (p?"caesarea":null);
  function inZone(site,key){
    if(!key)return true;
    const p=byId.get(site.id);
    if(key==="sharon")return !!p && !collectionKey(p.section);
    // Include both existing aqueducts in the regional water collection without duplicating pins.
    if(key==="waterworks" && (site.id==="caesarea-high-aqueduct" || site.id==="caesarea-lower-aqueduct"))return true;
    // The early Bronze Age areas on the same pipeline belong to a separate site.
    if(key==="kfar-saba")return p?.section==="east" && p.id.startsWith("kfar-saba-");
    if(key==="ibreika")return p?.section==="east" && p.id.startsWith("ibreika-");
    return section(p)===key;
  }
  const hubZoom = new Map([[hub,15],["apollonia-arsuf",16]]);
  const existingPairs = {
    ...Object.fromEntries(places.filter(p=>p.villa).map(p=>[p.id,p.id])),
    "apollonia-roman-villa":"apollonia-roman-villa",
    "caesarea-maritima":"caesarea-maritima", "caesarea-promontory-palace":"caesarea-promontory-palace",
    "caesarea-birds-mosaic":"caesarea-birds-mosaic", "banias-caesarea-philippi":"banias",
    "beit-shean-scythopolis":"beit-shean", "antipatris-tel-afek":"tel-afek-antipatris",
    "alexandrium-sartaba":"alexandrium", "sepphoris-tzippori":"tzippori",
    ...Object.fromEntries(["gamla","beit-guvrin-maresha","ashkelon","tel-dor","emmaus-nicopolis",
      "sebastia-samaria","avdat","mamshit","shivta"].map(id=>[id,id]))
  };
  const reverse = Object.fromEntries(Object.entries(existingPairs).map(([a,b])=>[b,a]));
  const counterpart = (id,arch) => arch ? reverse[id] : existingPairs[id];
  // Bind each permit to its own card. Do not index every permit mentioned
  // in a shared bibliography entry (e.g. three different permits in kseast).
  const normalize = s => s.toLowerCase().replace(/ё/g,"е")
    .replace(/[\u0591-\u05bd\u05bf\u05c1-\u05c2\u05c4-\u05c5\u05c7]/g,"")
    .replace(/([א-ת])[׳’']/g,"$1").replace(/־/g," ")
    .replace(/\b([abgs])[\s‐‑–—-]*(\d{2,5})\b/g,"$1$2")
    .replace(/[·–—-]/g," ").replace(/\s+/g," ").trim();
  const zoneForQuery = new Map(Object.entries(zones).flatMap(([key,z]) =>
    [z.he,...z.aliases].map(alias=>[normalize(alias),key])));
  // Transcribed stamps need token boundaries. HERACL is not a search for Heracles.
  const stamps=new Set(["heracl"]);
  const index = new WeakMap();
  const group = site => inZone(site,"caesarea");
  function matches(site,query,extra) {
    const q = normalize(query.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,""));
    if(!q) return true;
    if(zoneForQuery.has(q))return inZone(site,zoneForQuery.get(q));
    if(!index.has(site)){
      const p = byId.get(site.id);
      const body=[site.name,site.desc,site.highlight,site.periodText,site.period,site.viewNote]
        .flatMap(obj=>Object.values(obj||{}));
      if(typeof ILHebrew!=="undefined")body.push(ILHebrew.summary(site),ILHebrew.date(site));
      if(p){
        if(inZone(site,"sharon"))body.push(...zones.sharon.aliases);
        body.push(...zones[section(p)].aliases,...p.aliases,p.locator?.number,
          p.sector,...Object.values(p.detail||{}),...(p.figures||[]).flatMap(f=>[f.ru,f.en]));
        for(const key of works(p)){
          const doi=sources[key].doi||sources[key].citation?.match(/\b10\.\d{4,9}\/\S+/)?.[0];
          if(sources[key].authors)body.push(...sources[key].authors.map(a=>a.split(", ").reverse().join(" ")));
          if(doi)body.push(doi.replace(/\.$/,""));
        }
      }
      index.set(site,normalize(body.join(" ")));
    }
    const text = index.get(site)+" "+normalize(extra||"");
    return q.split(" ").every(w=>stamps.has(w)||/^[abgs]\d{2,5}(?:\/\d+)?$/.test(w)
      ? new RegExp("\\b"+w+"\\b").test(text) : text.includes(w));
  }
  function hash(raw) {
    try {return decodeURIComponent(raw.slice(1))} catch {return ""}
  }
  function heritage(site){
    const tentative=site.unescoTentative || (site.id===hub || site.id==="caesarea-promontory-palace" ? 1480 : null);
    if(tentative) return {list:"tentativelists",id:tentative};
    if(typeof site.unesco==="number")return {list:"list",id:site.unesco};
    return site.unesco?{list:"unknown"}:null;
  }
  function adapt(collection,arch){
    for(const p of places) {
      let row=collection.find(s=>s.id===p.id);
      // No invented scenic ratings on the villas map.
      if(!row && !arch && !p.villa)continue;
      if(!row){
        row={id:p.id,region:p.region||"coast",links:[]};
        if(!arch)Object.assign(row,{type:"villa",subtype:p.subtype || "probable-villa",view:null,
          viewNote:{ru:"Панорама с места раскопок не оценена.",en:"The view from the excavation has not been rated."}});
        collection.push(row);
      }
      const imageFile=p.photo?decodeURIComponent(p.photo.url.split("File:")[1]):null;
      Object.assign(row,{name:p.name,coords:p.coords,desc:p.desc,imageFile});
      if(p.tentative)row.unescoTentative=p.tentative;
      if(p.id===hub || p.id==="caesarea-promontory-palace")row.unescoTentative=1480;
      if(arch) Object.assign(row,{periods:p.periods,mainPeriod:p.periods[0],highlight:p.highlight,
        periodText:p.periodText,unesco:p.unesco||!!heritage(row)});
      else row.period=p.periodText;
    }
  }
  // Stage both collections before exposing either one. Readers of the old
  // global arrays still see their original identity after a successful load.
  const staged=[];
  function prepare(source,arch){
    const rows=source.map(s=>({...s}));
    adapt(rows,arch);
    const ids=new Set(rows.map(s=>s.id));
    if(ids.size!==rows.length || arch && (ids.size!==ILRecords.byId.size ||
       rows.some(s=>!ILRecords.byId.has(s.id))))throw Error("Incomplete Israel catalogue");
    staged.push([source,rows]);
  }
  if(typeof SITES!=="undefined")prepare(SITES,false);
  if(typeof ARCH_SITES!=="undefined")prepare(ARCH_SITES,true);
  for(const [source,rows] of staged)source.splice(0,source.length,...rows);
  // At small scales keep a named city if it passes the filters. A filtered-out
  // parent must never hide a match, including a single child reached via search.
  function displayed(vis,zoom,selected){
    const active=new Set(vis.map(s=>s.id));
    const parents=new Set(vis.map(s=>byId.get(s.id)?.parent).filter(Boolean));
    return vis.filter(s=>{
      if(selected===s.id)return true;
      const {parent,overview,minZoom=16}=byId.get(s.id)||{};
      if(overview && active.has(overview) && zoom<minZoom)return false;
      if(parent && active.has(parent))return zoom>=hubZoom.get(parent);
      return !parents.has(s.id)||zoom<hubZoom.get(s.id);
    });
  }
  // Sector letters/numbers refer to the excavation plan, never to marker counts.
  function sectors(p) {
    if(!p)return [];
    const root=p.parent||p.overview||p.id;
    return places.filter(q=>q.sector && (q.id===root||q.parent===root||q.overview===root));
  }
  return {sectors,zones,collectionKey,section,inZone,hubZoom,hub,byId,places,sources,works,citedTogether,group,matches,heritage,counterpart,hash,displayed};
})();
