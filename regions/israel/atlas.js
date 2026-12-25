(() => {
  "use strict";
  // Freeze the legacy villa URLs here. The landing page needs no map or catalogue download.
  const oldVillas=new Set(`masada-northern-palace herodium-upper-palace dok-fortress alexandrium-sartaba apollonia-roman-villa cypros-fortress hyrcania-fortress ein-feshkha horvat-aqav caesarea-promontory-palace jerusalem-herods-palace-citadel sepphoris-dionysus-house horvat-eleq ein-yael khirbet-el-muraq tel-anafa caesarea-birds-mosaic jericho-winter-palaces banias-agrippa-palace lod-mosaic-villa jerusalem-palatial-mansion caesarea-maritima beit-shean-scythopolis sepphoris-tzippori tiberias-hamat hippos-sussita gamla beit-guvrin-maresha ashkelon akko-ptolemais tel-dor antipatris-tel-afek emmaus-nicopolis jerusalem-aelia-capitolina sebastia-samaria banias-caesarea-philippi magdala avdat mamshit shivta umm-khalid-roman-villa ibreika-villa`.split(" "));
  function destination(hash){
    let id;
    try{id=decodeURIComponent(hash.slice(1))}catch{return ""}
    if(oldVillas.has(id))return "villas.html";
    if(/^(?:site=[a-z0-9-]+|period=[a-z0-9-]+|visit|sharon|netanya|caesarea|apollonia|east|poleg|hefer|hadera|ibreika)$/.test(id))return "sites.html";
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
  function render(){
    const lang=VRNav.getLang();
    document.documentElement.lang=lang;
    document.title=(lang==="ru"?"Археологический атлас Израиля":"Archaeological atlas of Israel")+" · Villae Romanae";
    for(const [el,ru] of copy)el.textContent=lang==="ru"?ru:el.dataset.en;
    for(const a of document.querySelectorAll("main a")){
      const url=new URL(a.href);
      url.searchParams.set("lang",lang);
      url.searchParams.set("vr",document.documentElement.dataset.release);
      a.href=url.href;
    }
  }
  window.addEventListener("vr:langchange",render);
  render();
})();
