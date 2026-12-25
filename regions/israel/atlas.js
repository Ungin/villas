(() => {
  "use strict";
  // Freeze the legacy villa URLs here. The atlas uses the site catalogue and loads no villa map.
  const oldVillas=new Set(`masada-northern-palace herodium-upper-palace dok-fortress alexandrium-sartaba apollonia-roman-villa cypros-fortress hyrcania-fortress ein-feshkha horvat-aqav caesarea-promontory-palace jerusalem-herods-palace-citadel sepphoris-dionysus-house horvat-eleq ein-yael khirbet-el-muraq tel-anafa caesarea-birds-mosaic jericho-winter-palaces banias-agrippa-palace lod-mosaic-villa jerusalem-palatial-mansion caesarea-maritima beit-shean-scythopolis sepphoris-tzippori tiberias-hamat hippos-sussita gamla beit-guvrin-maresha ashkelon akko-ptolemais tel-dor antipatris-tel-afek emmaus-nicopolis jerusalem-aelia-capitolina sebastia-samaria banias-caesarea-philippi magdala avdat mamshit shivta umm-khalid-roman-villa ibreika-villa`.split(" "));
  function destination(hash){
    let id;
    try{id=decodeURIComponent(hash.slice(1))}catch{return ""}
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
  let guide=ILGuide.defaults();
  function update(){
    const rows=except=>ARCH_SITES.filter(s=>(!era.value||s.periods.includes(era.value)) && ILGuide.accepts(s,guide,except));
    ILGuide.counts(guide,rows);
    const n=rows().length;
    const ru=VRNav.getLang()==="ru";
    results.textContent=n?(ru?"На карте · ":"Show on map · ")+n:(ru?"Нет совпадений":"No results");
    if(!n){results.removeAttribute("href");return}
    const url=new URL("sites.html",location.href);
    url.searchParams.set("lang",VRNav.getLang());
    url.searchParams.set("vr",document.documentElement.dataset.release);
    for(const key of Object.keys(ILGuide.labels)){
      if(guide[key])url.searchParams.set(key,guide[key]);
    }
    if(era.value)url.searchParams.set("era",era.value);
    results.href=url.href;
  }
  document.getElementById("atlas-filter").onclick=()=>{
    dialog.showModal();
    dialog.querySelector(".guide-scroll").scrollTop=0;
  };
  document.getElementById("dismiss-filters").onclick=()=>dialog.close();
  document.getElementById("clear-options").onclick=()=>{
    guide=ILGuide.defaults();era.value="";update();
  };
  era.onchange=update;
  results.onclick=()=>dialog.close();
  function render(){
    const lang=VRNav.getLang();
    document.documentElement.lang=lang;
    document.title=(lang==="ru"?"Археологический атлас Израиля":"Archaeological atlas of Israel")+" · Villae Romanae";
    for(const [el,ru] of copy)el.textContent=lang==="ru"?ru:el.dataset.en;
    for(const a of document.querySelectorAll("main a:not(#show-results)")){
      const url=new URL(a.href);
      url.searchParams.set("lang",lang);
      url.searchParams.set("vr",document.documentElement.dataset.release);
      a.href=url.href;
    }
    const selected=era.value;
    era.replaceChildren(new Option(lang==="ru"?"Все эпохи":"All eras",""));
    for(const p of PERIODS)era.add(new Option(p.name[lang],p.id));
    era.value=selected;
    ILGuide.controls(lang,(key,value)=>{guide[key]=value;update()});
    update();
  }
  window.addEventListener("vr:langchange",render);
  render();
})();
