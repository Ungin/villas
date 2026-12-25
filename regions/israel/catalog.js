// Maintain the original collections and address formats. A place can feature in both.
const IL = (() => {
  const {hub, places, sources} = IL_CAESAREA;
  const byId = new Map(places.map(p => [p.id,p]));
  const existingPairs = {
    "caesarea-maritima":"caesarea-maritima", "caesarea-promontory-palace":"caesarea-promontory-palace",
    "caesarea-birds-mosaic":"caesarea-birds-mosaic", "banias-caesarea-philippi":"banias",
    "beit-shean-scythopolis":"beit-shean", "antipatris-tel-afek":"tel-afek-antipatris",
    "alexandrium-sartaba":"alexandrium", "sepphoris-tzippori":"tzippori",
    ...Object.fromEntries(["gamla","beit-guvrin-maresha","ashkelon","tel-dor","emmaus-nicopolis",
      "sebastia-samaria","avdat","mamshit","shivta"].map(id=>[id,id]))
  };
  const reverse = Object.fromEntries(Object.entries(existingPairs).map(([a,b])=>[b,a]));
  const counterpart = (id,arch) => arch ? reverse[id] : existingPairs[id];
  const normalize = s => s.toLowerCase().replace(/ё/g,"е").replace(/[·–—-]/g," ").replace(/\s+/g," ").trim();
  const aliases = byId.get(hub).aliases.map(normalize);
  const index = new WeakMap();
  const group = site => byId.has(site.id);
  function matches(site,query,extra) {
    const q = normalize(query);
    if(!q) return true;
    if(aliases.includes(q)) return group(site);
    if(!index.has(site)){
      const p = byId.get(site.id);
      index.set(site, normalize([site.name,site.desc,site.highlight,site.periodText,site.period,site.viewNote]
        .flatMap(obj=>Object.values(obj||{})).concat(p ? [...aliases,...p.aliases] : []).join(" ")));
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
      if(!row && !arch)continue;
      if(!row){
        row={id:p.id,region:"coast",links:[]};
        collection.push(row);
      }
      const imageFile=decodeURIComponent(p.photo.url.split("File:")[1]);
      Object.assign(row,{name:p.name,coords:p.coords,desc:p.desc,imageFile});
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
    const hasHub=vis.some(s=>s.id===hub), children=vis.some(s=>byId.get(s.id)?.parent);
    const overview=hasHub && children && zoom<15;
    return vis.filter(s=>!group(s) || selected===s.id || (s.id===hub ? !children||overview : !overview));
  }
  return {hub,byId,places,sources,group,matches,heritage,counterpart,hash,displayed};
})();
