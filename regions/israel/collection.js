// The bibliography and the field index share the same permanent anchor IDs.
const AtlasCollection=(()=>{
  // Only the current city's data script is loaded. Keeping layout with the
  // city and offsets with the find avoids moving a dot when rows are reordered.
  const cities={
    akko:{
      data:()=>typeof IL_AKKO==="undefined"?null:IL_AKKO,
      title:["Акко","Akko","עכו"], trail:"akWalk", story:akkoStory, legend:akkoLegend,
      note:()=>tr("Выберите номер. Точки — ориентиры раскопок.","Select a number. Dots mark approximate locations.","בחרו מספר. הנקודות מסמנות מיקומים משוערים."),
      height:224, grid:{east:206980,north:759220,x:45,y:46,scale:.132},
      offsets:{
        "akko-tel":[0,-33], "akko-piers":[30,-34], "akko-stamps":[30,20],
        "akko-quay":[-9,27], "akko-heracles":[24,-8], "akko-zemer":[14,-26], "akko-floor":[-23,23]
      }
    },
    beersheba:{
      data:()=>typeof IL_BEERSHEBA==="undefined"?null:IL_BEERSHEBA,
      title:["Беэр-Шева","Beersheba","באר שבע"], trail:"bsPark", story:beershebaStory, legend:beershebaLegend,
      note:()=>tr("Слева — раскопы в городе. Справа — город и тель. Выберите номер.","Left, the city digs. Right, the city and the tell. Select a number.","משמאל החפירות בעיר, מימין העיר והתל. בחרו מספר."),
      height:244, grid:{east:180177.5,north:572750,x:68,y:29,scale:.119},
      insets:{"tel-beer-sheva":{east:180177.5,north:572750,x:225,y:84,scale:.025}},
      offsets:{
        "tel-beer-sheva":[0,-30], "bs-beter":[-31,-6], "bs-market":[34,20],
        "bs-eshel":[-33,1], "bs-station":[30,-24], "bs-hankin":[40,21], "bs-balfour":[-31,0]
      },
      media:{"tel-beer-sheva":()=>({
        title:tr("План и координаты","Plan and coordinates"),
        links:ext(sources.bsPlan.url+"#page=2",tr("Маршрут и план · PDF","Visitor route and plan · PDF"))+paperTag("bsWorld")
      })}
    }
  };
  const city=cities[document.body.dataset.collection || "akko"];
  const data=city?.data();
  const el=id=>document.getElementById(id);
  if(!data){
    const error=el("ak-cards");
    error.setAttribute("role","alert");
    error.textContent=VRNav.getLang()==="ru"
      ?"Не удалось загрузить коллекцию. Обновите страницу или откройте карту."
      :"Could not load the collection. Reload this page or open the map.";
    return;
  }
  const {sources,places,papers}=data;
  const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const ref=key=>"ref-"+key;
  const num=i=>String(i+1).padStart(2,"0");
  const sequence=key=>num(papers.indexOf(key));
  const ext=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)} ↗</a>`;
  const copy=[...el("collection").querySelectorAll("[data-en]")].map(a=>[a,a.textContent]);
  const linkCopy=[...document.querySelectorAll("[data-page-link]")].map(a=>[a,a.href]);
  const anchors=new Map(places.map(p=>[p.id,p]));
  const entries=new Map(papers.map(k=>[ref(k),k]));
  let lang=VRNav.getLang();
  const tr=(ru,en,he)=>lang==="ru"?ru:lang==="he"?he:en;
  function local(path){
    const u=new URL(path,location.href);
    u.searchParams.set("lang",lang);
    u.searchParams.set("vr",document.documentElement.dataset.release);
    return u.href;
  }
  const pub=StrataPublications;
  const index=pub.keyed(sources,places);
  const paper=key=>index.publication(key).record;
  function akkoLegend(){
    return `<g fill="#d7e9e5" font-size="12">
          <path d="M22 46V15m-6 14 6-14 6 14" stroke="currentColor" fill="none" stroke-width="1.5"/>
          <text x="18" y="61">N</text>
          <path d="M138 194v7h66v-7" fill="none" stroke="currentColor" stroke-width="2"/>
          <text x="171" y="188" text-anchor="middle">500 ${tr("м","m","מ׳")}</text>
          <text x="72" y="150">${tr("Гавань","Harbour","נמל")}</text>
          <text x="240" y="161">${tr("Холм","Tell","תל")}</text>
        </g>`;
  }
  function beershebaLegend(){
    return `<g fill="#f9e4c9" font-size="12" text-anchor="middle">
        <path d="M197 0v244" stroke="#bd9969" stroke-dasharray="3 5"/>
        <path d="M15 38V14m-5 10 5-10 5 10" fill="none" stroke="#fff4d5"/>
        <text x="15" y="52">N</text>
        <path d="M115 214v7h59.5v-7" fill="none" stroke="#fff4d5"/>
        <text x="145" y="208">500 ${tr("м","m","מ׳")}</text>
        <text x="280" y="18">${tr("Долина","Valley","בקעה")}</text>
        <rect x="221" y="80" width="21.2" height="47" rx="3" stroke="#f8d197" fill="#f8d19733"/>
        <text x="240" y="145">${tr("Город","City","עיר")}</text>
        <text x="338" y="110">${tr("Тель","Tell","תל")}</text>
        <path d="M260 214v7h50v-7" fill="none" stroke="#fff4d5"/>
        <text x="285" y="208">2 ${tr("км","km","ק״מ")}</text>
      </g>`;
  }
  function diagram(){
    // Isotropic projection, north up. Only the leader endpoints are offset.
    const marks=places.map((p,i)=>{
      const [e,n]=p.locator.grid,[dx,dy]=city.offsets[p.id];
      const grid=city.insets?.[p.id] || city.grid;
      const x=grid.x+(e-grid.east)*grid.scale;
      const y=grid.y+(grid.north-n)*grid.scale;
      return `<a href="#${p.id}" aria-label="${num(i)} · ${esc(p.name[lang])}">
        <title>${esc(p.name[lang])}</title>
        <g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})">
          <path d="M0 0l${dx} ${dy}" stroke="#9bdaca" stroke-width="1.4"/>
          <circle r="3.5" fill="#ffce7d"/>
          <circle cx="${dx}" cy="${dy}" r="22" fill="transparent"/>
          <circle class="ak-dot" cx="${dx}" cy="${dy}" r="16" fill="#164d55" stroke="#9bdaca"/>
          <text x="${dx}" y="${dy+4.5}" text-anchor="middle" fill="white" font-weight="600" font-size="13">${num(i)}</text>
        </g></a>`;
    }).join("");
    return `<div class="ak-diagram"><div>${tr("Схема раскопок","Excavation locations","מיקום החפירות")} <span>ITM</span></div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 372 ${city.height}" role="group" aria-label="${tr("Выберите номер карточки","Select an entry number","בחירת מספר רשומה")}">
        <defs><pattern id="ak-grid" width="33" height="33" patternUnits="userSpaceOnUse"><path d="M0 33V0H33" stroke="#82b9b1" stroke-opacity=".26" fill="none"/></pattern></defs>
        <rect width="372" height="100%" fill="url(#ak-grid)"/>
        ${city.legend()}${marks}
      </svg>
      <small>${city.note()}</small></div>`;
  }
  const paperTag=k=>!papers.includes(k)?ext(sources[k].url,sources[k].title[lang]):`<a class="ak-cite" href="#${ref(k)}">${sequence(k)} · ${esc(sources[k].authors[0].split(",")[0])} ${sources[k].year}</a>`;
  function beershebaStory(){
    return `<details class="ak-history"><summary>${tr("Как узнать виллу по плану?","Can a plan identify a villa?")}</summary>
      <p>${tr("На улице Ханкин нашли дворы, комнаты и погреб. Авторы оставили открытым вопрос о назначении двух зданий. Сравните план участка B с аэрофотографией усадьбы в Гиват-Огере. Какие находки помогают отличить жилище от общественного здания?","Courtyards, rooms and a cellar came to light on Hankin Street. The use of the two buildings is still uncertain. Compare Area B with the aerial view of Giv‘at Oger. Which finds help distinguish a dwelling from a public building?")}</p>
      <a class="ak-cite" href="#bs-hankin">${tr("06 · Улица Ханкин","06 · Hankin Street")}</a> ${paperTag("bsOger")}</details>`;
  }
  function akkoStory(){
    return `<details class="ak-history"><summary>${tr("Как менялась гавань","How the harbour moved")}</summary>
      <p>${tr("По реконструкции исследователей, до начала персидского периода суда могли стоять в устье Наамана к югу от холма. Позже стоянка сместилась к западному склону. Керны и геофизические профили уточняют вероятное место на юго-западе.","Researchers place an anchorage at the mouth of the Na‘aman south of the mound until the early Persian period. It later shifted west. Sediment cores and geophysics point to the southwestern flank.")}</p>
      ${paperTag("akCoast")} ${paperTag("akGeo")}
      <p>${tr("В эллинистическое время порт обустроили у мыса нынешнего Старого города. Здесь сохранилась сама кладка причала. Даты перемещения гавани и переселения горожан могли различаться.","In the Hellenistic period a built harbour took shape at the promontory of the present Old City. The quay masonry survives here. The shift in harbour use and the movement of the population may have occurred at different times.")}</p>
      ${paperTag("akQuay")} ${paperTag("akDig")}</details>`;
  }
  const access={
    telPark:["Национальный парк","National park"], mound:["Тропа","Trail"],
    sea:["Под водой","Underwater"], excavation:["По плану","Plans only"]
  };
  function brief(p,i){
    const kind={telPark:"גן לאומי",mound:"שביל",sea:"מתחת למים",excavation:"תיעוד חפירה"}[p.accessKind];
    const refs=p.references.map(([k])=>k).filter(k=>papers.includes(k));
    return `<details class="ak-record" id="${p.id}">
      <summary><span class="ak-index">${num(i)}</span><span class="ak-label">
        <span class="ak-where">${kind}</span><span class="ak-title">${esc(p.name.he)}</span>
        <span class="ak-when">${esc(ILHebrew.summary(p))}</span></span><span class="ak-expand" aria-hidden="true"></span></summary>
      <div class="ak-inside">
        <div class="ak-locator"><bdi dir="ltr">${esc(p.locator.number)}</bdi>
          <span>${p.approx?"מיקום משוער · ":""}<bdi dir="ltr">ITM ${p.locator.grid.join(" / ")}</bdi></span>
          <a href="${esc(local("sites.html#site="+p.id))}">הצגה במפה ←</a></div>
        <h3>מקורות</h3>${refs.map(paperTag).join(" ")}
        ${ILHebrew.full}
      </div></details>`;
  }
  function record(p,i){
    const visit=tr(...access[p.accessKind]);
    const items=p.evidence.map(note=>{
      const title={reported:tr("По источнику","Reported"),interpretation:tr("Интерпретация","Interpretation"),uncertain:tr("Что неизвестно","Uncertainty")};
      return `<div class="ak-claim"><b>${title[note.kind]}</b><p>${esc(note[lang])}</p>${note.sources.map(paperTag).join(" ")}</div>`;
    }).join("");
    const mentioned=p.references.map(([k])=>k).filter(k=>papers.includes(k)&&!p.evidence.some(note=>note.sources.includes(k)));
    const media=city.media?.[p.id]?.() || {
      title:tr("Иллюстрации из отчёта IAA","Figures from the IAA report"),
      links:p.figures.map(f=>ext(f.url,tr("Рис. ","Fig. ","איור ")+f.n+" · "+(f[lang]||f.en))).join("")
    };
    return `<details class="ak-record" id="${p.id}">
      <summary><span class="ak-index">${num(i)}</span><span class="ak-label"><span class="ak-where">${esc(p.name[lang].split(" · ")[0])} · ${visit}</span>
      <span class="ak-title">${esc(p.heading[lang])}</span><span class="ak-when">${esc(p.periodText[lang])}</span></span><span class="ak-expand" aria-hidden="true"></span></summary>
      <div class="ak-inside">
        <p class="ak-lead">${esc(p.desc[lang])}</p><p>${esc(p.detail[lang])}</p>
        <div class="ak-locator"><strong>${esc(p.locator.number)}</strong><span>${p.approx?tr("Ориентир","Approximate location")+" · ":""}ITM ${p.locator.grid.join(" / ")}</span>
          <a href="${esc(local("sites.html#site="+p.id))}">${tr("На карте","View on map")} →</a></div>
        <h3>${media.title}</h3><div class="ak-figures">${media.links}</div>
        ${items}
        ${mentioned.length?`<div class="ak-claim"><b>${tr("Для сравнения","For comparison")}</b> ${mentioned.map(paperTag).join(" ")}</div>`:""}
      </div></details>`;
  }
  function bibliography(){
    const kinds={book:tr("Сборник отчётов","Edited volume","קובץ דוחות"),report:tr("Итоговый отчёт","Final report","דוח סופי"),preliminary:tr("Предварительный отчёт","Preliminary report","דוח ראשוני"),archive:tr("Архив","Archive","ארכיון"),study:tr("Исследование","Study","מחקר")};
    return papers.map(k=>{
      const s=sources[k], links=places.flatMap((p,i)=>index.publication(k).citations.some(c=>c.site===p.id)
        ?[`<a class="ak-cite" href="#${p.id}">${num(i)} · ${esc(p.name[lang].split(" · ")[0])}</a>`]:[]);
      const doi=pub.doiUrl(paper(k));
      return `<article class="ak-paper" id="${ref(k)}" tabindex="-1">
        <div class="ak-where">${sequence(k)} · ${kinds[s.category]}</div><h3 dir="auto">${esc(s.title[lang]||s.title.en)}</h3>
        <p class="ak-byline">${esc(s.authors.map(a=>a.split(", ").reverse().join(" ")).join(" · "))}</p>
        <p class="ak-citation">${esc(s.imprint)}</p>
        ${doi?`<div class="ak-doi"><bdi>${ext(doi,"DOI "+s.doi)}</bdi></div>`:""}
        <p dir="auto" lang="${lang==="he"?"en":lang}">${esc(s.read[lang]||s.read.en)}</p>
        ${s.figures?`<div class="ak-figures">${s.figures.map(f=>ext(f.url,tr("Рис. ","Fig. ","איור ")+f.n+" · "+(f[lang]||f.en))).join("")}</div>`:""}
        <div class="ak-backlinks">${links.join(" ")}</div>
        <div class="ak-actions">${ext(s.url,tr("Открыть источник","Open source","פתיחת המקור"))}
          <button type="button" data-cite="${k}">${tr("Копировать ссылку и описание","Copy citation and link","העתקת הציטוט והקישור")}</button></div>
        <div class="ak-status" role="status"></div>
      </article>`;
    }).join("");
  }
  function navigate(scroll){
    const h=location.hash.slice(1), paper=entries.has(h), site=anchors.has(h), library=paper||h==="bibliography";
    el("places").hidden=library;
    el("bibliography").hidden=!library;
    for(const a of document.querySelectorAll(".ak-switch a")){
      if(a.hash===(library?"#bibliography":"#places"))a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    for(const mark of el("ak-plan").querySelectorAll("svg a")){
      if(mark.getAttribute("href")==="#"+h)mark.setAttribute("aria-current","location");
      else mark.removeAttribute("aria-current");
    }
    let target=null;
    const focus=sourceLink(history.state?.akFocus);
    el("ak-return")?.remove();
    if(paper){
      target=el(h);
      const origin=sourceLink(history.state?.akReturn);
      if(origin?.hash===location.hash){
        const back=document.createElement("a");
        back.id="ak-return";
        back.href="#"+(origin.closest("details").id || "places");
        back.textContent=tr("← К месту ссылки","← Back to citation","חזרה להפניה →");
        target.prepend(back);
      }
    }else if(!library && focus){
      target=focus;
      target.closest("details").open=true;
    }else if(site){
      el(h).open=true;
      target=el(h).querySelector("summary");
    }else if(h==="places"||h==="bibliography")target=el(h);
    if(scroll && target){
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"start"});
    }
  }
  function sourceLink(id){
    return id && el(id)?.matches("#ak-cards a.ak-cite") ? el(id) : null;
  }
  function render(event){
    const historyOpen=document.querySelector(".ak-history")?.open;
    const opened=[...document.querySelectorAll(".ak-record[open]")].map(d=>d.id);
    lang=VRNav.getLang();
    document.documentElement.lang=lang;
    document.title=tr(...city.title)+tr(" · Археологический атлас Израиля"," · Archaeological atlas of Israel"," · אטלס הארכאולוגיה של ישראל");
    for(const [node,ru] of copy)node.textContent=lang==="ru"?ru:node.dataset[lang];
    for(const [node,url] of linkCopy)node.href=local(url);
    const print=el("ak-print");
    print.title=tr("Печатать коллекцию с библиографией","Print collection and bibliography","הדפסת האוסף והביבליוגרפיה");
    print.setAttribute("aria-label",print.title);
    el("ak-trail").href=sources[city.trail].url;
    el("n-sites").textContent=places.length;
    el("n-papers").textContent=papers.length;
    el("ak-plan").innerHTML=diagram();
    el("ak-cards").innerHTML=lang==="he"?places.map(brief).join(""):city.story()+places.map(record).join("");
    el("ak-biblio").innerHTML=bibliography();
    // A paper may be cited more than once, even within one entry.
    for(const entry of el("ak-cards").querySelectorAll("details")){
      entry.querySelectorAll('a[href^="#ref-"]').forEach((a,i)=>{
        a.id="cite-"+(entry.id || "story")+"-"+i;
      });
    }
    if(historyOpen && lang!=="he")document.querySelector(".ak-history").open=true;
    for(const id of opened)el(id).open=true;
    navigate(!event);
  }
  el("ak-biblio").addEventListener("click",async e=>{
    const b=e.target.closest("button[data-cite]");
    if(!b)return;
    const text=pub.citationText(paper(b.dataset.cite)),box=b.closest("article").querySelector(".ak-status");
    try{
      await navigator.clipboard.writeText(text);
      box.textContent=tr("Библиографическая запись скопирована","Citation copied","הציטוט הועתק");
    }catch{
      const input=document.createElement("textarea");
      input.readOnly=true;input.value=text;
      input.setAttribute("aria-label",tr("Выделенная запись для копирования","Selected citation to copy","ציטוט מסומן להעתקה"));
      box.replaceChildren(input);input.focus();input.select();
    }
  });
  const exportRows=papers.map(paper);
  el("ak-ris").href=pub.risUrl(exportRows);
  let closed=null;
  window.addEventListener("beforeprint",()=>{
    if(closed)return;
    closed=[...document.querySelectorAll(".ak-record:not([open]),.ak-history:not([open])")];
    for(const d of closed)d.open=true;
  });
  window.addEventListener("afterprint",()=>{
    for(const d of closed || [])d.open=false;
    closed=null;
  });
  el("ak-print").onclick=()=>window.print();
  window.addEventListener("vr:langchange",render);
  window.addEventListener("hashchange",()=>navigate(true));
  el("collection").addEventListener("click",event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    // HTML and SVG anchors both expose href through getAttribute().
    const hash=a.getAttribute("href");
    if(hash==="#collection")return;
    if(hash===location.hash){
      event.preventDefault();
      navigate(true);
      return;
    }
    const toPaper=sourceLink(a.id);
    const returning=hash===el("ak-return")?.hash;
    if(!toPaper && !returning)return;
    // Leave public fragments untouched. Store the precise in-text link on
    // both history entries for Back, Forward and the explicit return link.
    const id=toPaper ? a.id : history.state.akReturn;
    try{
      if(toPaper)history.replaceState({...history.state,akFocus:id},"");
      history.pushState(toPaper?{akReturn:id}:{akFocus:id},"",hash);
    }catch{return}
    event.preventDefault();
    navigate(true);
  });
  document.querySelector(".ak-switch").hidden=false;
  render();
  return {ris:()=>pub.ris(exportRows)};
})();
