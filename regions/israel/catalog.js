// Maintain the original collections and address formats. A place can feature in both.
const IL = (() => {
  const {hub} = IL_CAESAREA;
  const places = [...IL_CAESAREA.places,...IL_SHARON.places];
  const sources = {...IL_CAESAREA.sources,...IL_SHARON.sources};
  const byId = new Map(places.map(p => [p.id,p]));
  const zones = {
    sharon:{ru:"Шарон · побережье и равнина",en:"Sharon · coast and plain",aliases:["Шарон","Sharon","שרון","השרון"]},
    apollonia:{ru:"Аполлония — Арсуф",en:"Apollonia–Arsuf",aliases:byId.get("apollonia-arsuf").aliases},
    poleg:{ru:"Шфаим, Полег и Эвен-Йехуда",en:"Shefayim, Poleg and Even Yehuda",aliases:["Полег","Poleg","פולג"]},
    netanya:{ru:"Нетания",en:"Netanya",aliases:["Нетания","Нетанья","Натания","Натанья","Нетании","Netanya","Natanya","נתניה"]},
    east:{ru:"Восточный Шарон",en:"Eastern Sharon",aliases:["Восточный Шарон","Eastern Sharon","מזרח השרון"]},
    "kfar-saba":{ru:"Кфар-Сава",en:"Kfar Saba",aliases:["Кфар-Сава","Кфар-Саба","Кфар-Саве","Кфар-Сабе","Kfar Saba","Kfar Sava","Kefar Saba","Kefar Sava","Kafr Saba","כפר סבא"]},
    ibreika:{ru:"Ибрейка",en:"Ibreika",aliases:["Ибрейка","Ибрика","Хирбат Ибрейка","Хирбет Ибрейка","Ibreika","Khirbat Ibreika","Kh. Ibreika","אבריכה","אבריקה"]},
    waterworks:{ru:"Вода Кесарии",en:"Water for Caesarea",aliases:["Вода Кесарии","Водоснабжение Кесарии","Water for Caesarea","Caesarea waterworks","מפעלי המים של קיסריה"]},
    hefer:{ru:"Долина Хефер",en:"Emek Hefer",aliases:["Хефер","Долина Хефер","Emek Hefer","עמק חפר"]},
    hadera:{ru:"Хадера",en:"Hadera",aliases:["Хадера","Hadera","חדרה"]},
    caesarea:{ru:"Кесария",en:"Caesarea",aliases:byId.get(hub).aliases}
  };
  const section = p=>p?.section || (p?"caesarea":null);
  function inZone(site,key){
    if(!key)return true;
    const p=byId.get(site.id);
    if(key==="sharon")return !!p;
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
  // Keep the permit prefix with its number. "B-255" must not match A-8255.
  const normalize = s => s.toLowerCase().replace(/ё/g,"е")
    .replace(/\b([ab])[\s–—-]*(\d{3,5})\b/g,"$1$2")
    .replace(/[·–—-]/g," ").replace(/\s+/g," ").trim();
  const zoneForQuery = new Map(Object.entries(zones).flatMap(([key,z]) =>
    z.aliases.map(alias=>[normalize(alias),key])));
  const index = new WeakMap();
  const group = site => inZone(site,"caesarea");
  function matches(site,query,extra) {
    const q = normalize(query);
    if(!q) return true;
    if(zoneForQuery.has(q))return inZone(site,zoneForQuery.get(q));
    if(!index.has(site)){
      const p = byId.get(site.id);
      index.set(site, normalize([site.name,site.desc,site.highlight,site.periodText,site.period,site.viewNote]
        .flatMap(obj=>Object.values(obj||{})).concat(p ? [...zones.sharon.aliases,...zones[section(p)].aliases,...p.aliases,p.locator?.number,p.sector,...Object.values(p.detail||{}),...(p.figures||[]).flatMap(f=>[f.ru,f.en])] : []).join(" ")));
    }
    const text = index.get(site)+" "+normalize(extra||"");
    return q.split(" ").every(w=>text.includes(w));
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
        row={id:p.id,region:"coast",links:[]};
        if(!arch)Object.assign(row,{type:"villa",subtype:p.subtype || "probable-villa",view:null,
          viewNote:{ru:"Панорама с места раскопок не оценена.",en:"The view from the excavation has not been rated."}});
        collection.push(row);
      }
      const imageFile=p.photo?decodeURIComponent(p.photo.url.split("File:")[1]):null;
      Object.assign(row,{name:p.name,coords:p.coords,desc:p.desc,imageFile});
      if(p.tentative)row.unescoTentative=p.tentative;
      if(p.id===hub || p.id==="caesarea-promontory-palace")row.unescoTentative=1480;
      if(arch) Object.assign(row,{periods:p.periods,mainPeriod:p.periods[0],highlight:p.highlight,
        periodText:p.periodText,unesco:!!heritage(row)});
      else row.period=p.periodText;
    }
  }
  if(typeof SITES!=="undefined")adapt(SITES,false);
  if(typeof ARCH_SITES!=="undefined")adapt(ARCH_SITES,true);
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
  return {sectors,zones,section,inZone,hubZoom,hub,byId,places,sources,group,matches,heritage,counterpart,hash,displayed};
})();
