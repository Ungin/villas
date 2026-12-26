(() => {
  "use strict";
  // Freeze the legacy villa URLs here. The atlas uses a compact filter index and loads no map.
  const oldVillas=new Set(`masada-northern-palace herodium-upper-palace dok-fortress alexandrium-sartaba apollonia-roman-villa cypros-fortress hyrcania-fortress ein-feshkha horvat-aqav caesarea-promontory-palace jerusalem-herods-palace-citadel sepphoris-dionysus-house horvat-eleq ein-yael khirbet-el-muraq tel-anafa caesarea-birds-mosaic jericho-winter-palaces banias-agrippa-palace lod-mosaic-villa jerusalem-palatial-mansion caesarea-maritima beit-shean-scythopolis sepphoris-tzippori tiberias-hamat hippos-sussita gamla beit-guvrin-maresha ashkelon akko-ptolemais tel-dor antipatris-tel-afek emmaus-nicopolis jerusalem-aelia-capitolina sebastia-samaria banias-caesarea-philippi magdala avdat mamshit shivta umm-khalid-roman-villa ibreika-villa`.split(" "));
  function destination(hash){
    let id;
    try{id=decodeURIComponent(hash.slice(1).split("&",1)[0])}catch{return ""}
    if(oldVillas.has(id))return "villas.html";
    if(/^(?:site=[a-z0-9-]+|period=[a-z0-9-]+|visit|akko|beersheba|sharon|netanya|caesarea|apollonia|east|poleg|hefer|waterworks|hadera|ibreika|kfar-saba)$/.test(id))return "sites.html";
    return "";
  }
  function follow(){
    const page=destination(location.hash);
    if(!page)return;
    const target=new URL(page,location.href);
    target.search=location.search;
    target.hash=location.hash;
    location.replace(target.href);
  }
  follow();
  window.addEventListener("hashchange",follow);
  const copy=[...document.querySelectorAll("main [data-en]")].map(el=>[el,el.textContent]);
  const dialog=document.getElementById("atlas-options");
  const era=document.getElementById("home-era");
  const results=document.getElementById("show-results");
  const opener=document.getElementById("atlas-filter");
  const warning=document.getElementById("atlas-warning");
  const index=typeof IL_HOME_INDEX==="undefined"?null:IL_HOME_INDEX;
  const eraIds=new Set(Array.isArray(index?.eras)?index.eras.map(p=>p?.id):[]);
  const valid=index?.version===Number(document.documentElement.dataset.release)
    && typeof ILGuide!=="undefined" && Array.isArray(index.rows)
    && index.size>0 && index.size===index.rows.length
    && new Set(index.rows.map(s=>s?.id)).size===index.size
    && eraIds.size>0 && eraIds.size===index.eras.length
    && index.eras.every(p=>p?.name?.ru && p.name.en && p.id)
    && index.rows.every(s=>s?.id && Object.hasOwn(ILGuide.labels.access,s.facets?.access)
       && Object.hasOwn(ILGuide.labels.level,s.facets.level) && Array.isArray(s.facets.type)
       && s.facets.type.every(type=>Object.hasOwn(ILGuide.labels.type,type))
       && Array.isArray(s.periods) && s.periods.length && s.periods.every(id=>eraIds.has(id)));
  opener.disabled=!valid;
  warning.hidden=valid;
  warning.querySelector("button").onclick=()=>location.reload();
  let guide=valid?ILGuide.defaults():null;
  function update(){
    const selected=era.value;
    const lang=VRNav.getLang(), ru=lang==="ru";
    const candidates=selected?index.rows.filter(s=>s.periods.includes(selected)):index.rows;
    ILGuide.counts(guide,except=>candidates.filter(s=>ILGuide.accepts(s,guide,except)));
    // As with the other filter groups, compute the alternatives without this filter.
    const filtered=index.rows.filter(s=>ILGuide.accepts(s,guide));
    const counts=new Map(index.eras.map(p=>[p.id,0]));
    for(const s of filtered)for(const id of s.periods)counts.set(id,counts.get(id)+1);
    era.options[0].textContent=(ru?"Все эпохи":lang==="he"?"כל התקופות":"All eras")+" · "+filtered.length;
    index.eras.forEach((p,i)=>{era.options[i+1].textContent=p.name[lang]+" · "+counts.get(p.id)});
    const n=selected?counts.get(selected):filtered.length;
    results.textContent=n?(ru?"На карте · ":lang==="he"?"הצגה במפה · ":"Show on map · ")+n:(ru?"Нет совпадений":lang==="he"?"אין תוצאות":"No results");
    results.setAttribute("aria-disabled",String(!n));
    if(!n){results.removeAttribute("href");return}
    const url=new URL("sites.html",location.href);
    url.searchParams.set("lang",lang);
    url.searchParams.set("vr",document.documentElement.dataset.release);
    for(const key of Object.keys(ILGuide.labels)){
      if(guide[key])url.searchParams.set(key,guide[key]);
    }
    if(selected)url.searchParams.set("era",selected);
    results.href=url.href;
  }
  opener.onclick=()=>{
    dialog.showModal();
    dialog.querySelector(".guide-scroll").scrollTop=0;
  };
  document.getElementById("dismiss-filters").onclick=()=>dialog.close();
  document.getElementById("clear-options").onclick=()=>{
    guide=ILGuide.defaults();era.value="";update();
  };
  era.onchange=update;
  results.onclick=()=>{if(results.hasAttribute("href"))dialog.close()};
  function render(){
    const lang=VRNav.getLang();
    document.documentElement.lang=lang;
    document.title=(lang==="ru"?"Археологический атлас Израиля":lang==="he"?"אטלס הארכאולוגיה של ישראל":"Archaeological atlas of Israel")+" · "+(document.documentElement.dataset?.brand || "Villae Romanae");
    for(const [el,ru] of copy)el.textContent=lang==="ru"?ru:el.dataset[lang];
    for(const a of document.querySelectorAll("main a:not(#show-results)")){
      const url=new URL(a.href);
      url.searchParams.set("lang",lang);
      url.searchParams.set("vr",document.documentElement.dataset.release);
      a.href=url.href;
    }
    if(!valid)return;
    const selected=era.value;
    era.replaceChildren(new Option(lang==="ru"?"Все эпохи":lang==="he"?"כל התקופות":"All eras",""));
    for(const p of index.eras)era.add(new Option(p.name[lang],p.id));
    era.value=selected;
    ILGuide.controls(lang,(key,value)=>{guide[key]=value;update()});
    update();
  }
  window.addEventListener("vr:langchange",render);
  render();
})();
