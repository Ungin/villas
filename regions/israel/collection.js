// The bibliography and the field index share the same permanent anchor IDs.
const AtlasCollection=(()=>{
  const south=document.body.dataset.collection==="beersheba";
  const {sources,places,papers}=south?IL_BEERSHEBA:IL_AKKO;
  const el=id=>document.getElementById(id);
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
  const tr=(ru,en)=>lang==="ru"?ru:en;
  function local(path){
    const u=new URL(path,location.href);
    u.searchParams.set("lang",lang);
    u.searchParams.set("vr",document.documentElement.dataset.release);
    return u.href;
  }
  const cite=s=>s.citation+" "+(s.doi?"https://doi.org/"+s.doi:s.url);
  function ris(){
    return papers.map(key=>{
      const s=sources[key];
      const book=s.category==="book";
      const fields=[["TY",book?"BOOK":s.category==="archive"?"RPRT":"JOUR"],["TI",s.workTitle],
        ...s.authors.map(a=>[book?"ED":"AU",a]),["PY",s.year],[book||s.category==="archive"?"PB":"JO",s.journal],["SN",s.isbn],
        ["VL",s.volume],["IS",s.issue],["SP",s.pages?.split("-")[0]],["EP",s.pages?.split("-")[1]],
        ["DO",s.doi],["UR",s.url],["LA","English"]];
      return fields.filter(([,v])=>v).map(([tag,v])=>tag+"  - "+v).join("\r\n")+"\r\nER  - \r\n";
    }).join("\r\n");
  }
  function diagram(){
    // Isotropic projection, north up. The leader endpoints alone are offset for touch.
    const offsets=south?[[0,-30],[-31,-6],[34,20],[-33,1],[30,-24],[40,21],[-31,0]]:[[0,-33],[30,-34],[30,20],[-9,27],[24,-8],[14,-26],[-23,23]];
    const marks=places.map((p,i)=>{
      const [e,n]=p.locator.grid,[dx,dy]=offsets[i];
      const overview=south && i===0;
      const x=overview?225+(e-180177.5)*.025:south?68+(e-180177.5)*.119:45+(e-206980)*.132;
      const y=overview?84+(572750-n)*.025:south?29+(572750-n)*.119:46+(759220-n)*.132;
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
    const negev=`<g fill="#f9e4c9" font-size="12" text-anchor="middle">
        <path d="M197 0v244" stroke="#bd9969" stroke-dasharray="3 5"/>
        <path d="M15 38V14m-5 10 5-10 5 10" fill="none" stroke="#fff4d5"/>
        <text x="15" y="52">N</text>
        <path d="M115 214v7h59.5v-7" fill="none" stroke="#fff4d5"/>
        <text x="145" y="208">500 ${tr("м","m")}</text>
        <text x="280" y="18">${tr("Долина","Valley")}</text>
        <rect x="221" y="80" width="21.2" height="47" rx="3" stroke="#f8d197" fill="#f8d19733"/>
        <text x="240" y="145">${tr("Город","City")}</text>
        <text x="338" y="110">${tr("Тель","Tell")}</text>
        <path d="M260 214v7h50v-7" fill="none" stroke="#fff4d5"/>
        <text x="285" y="208">2 ${tr("км","km")}</text>
      </g>`;
    return `<div class="ak-diagram"><div>${tr("Схема раскопок","Excavation locations")} <span>ITM</span></div>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 372 ${south?244:224}" role="group" aria-label="${tr("Выберите номер карточки","Select an entry number")}">
        <defs><pattern id="ak-grid" width="33" height="33" patternUnits="userSpaceOnUse"><path d="M0 33V0H33" stroke="#82b9b1" stroke-opacity=".26" fill="none"/></pattern></defs>
        <rect width="372" height="100%" fill="url(#ak-grid)"/>
        ${south?negev:`<g fill="#d7e9e5" font-size="12">
          <path d="M22 46V15m-6 14 6-14 6 14" stroke="currentColor" fill="none" stroke-width="1.5"/>
          <text x="18" y="61">N</text>
          <path d="M138 194v7h66v-7" fill="none" stroke="currentColor" stroke-width="2"/>
          <text x="171" y="188" text-anchor="middle">500 ${tr("м","m")}</text>
          <text x="72" y="150">${tr("Гавань","Harbour")}</text>
          <text x="240" y="161">${tr("Холм","Tell")}</text>
        </g>`}${marks}
      </svg>
      <small>${south?tr("Слева — раскопы в городе. Справа — город и тель. Выберите номер.","Left, the city digs. Right, the city and the tell. Select a number."):tr("Выберите номер. Точки — ориентиры раскопок.","Select a number. Dots mark approximate locations.")}</small></div>`;
  }
  const paperTag=k=>!papers.includes(k)?ext(sources[k].url,sources[k].title[lang]):`<a class="ak-cite" href="#${ref(k)}">${sequence(k)} · ${esc(sources[k].authors[0].split(",")[0])} ${sources[k].year}</a>`;
  function story(){
    if(south)return `<details class="ak-history"><summary>${tr("Как узнать виллу по плану?","Can a plan identify a villa?")}</summary>
      <p>${tr("На улице Ханкин нашли дворы, комнаты и погреб. Авторы оставили открытым вопрос о назначении двух зданий. Сравните план участка B с аэрофотографией усадьбы в Гиват-Огере. Какие находки помогают отличить жилище от общественного здания?","Courtyards, rooms and a cellar came to light on Hankin Street. The use of the two buildings is still uncertain. Compare Area B with the aerial view of Giv‘at Oger. Which finds help distinguish a dwelling from a public building?")}</p>
      <a class="ak-cite" href="#bs-hankin">${tr("06 · Улица Ханкин","06 · Hankin Street")}</a> ${paperTag("bsOger")}</details>`;

    return `<details class="ak-history"><summary>${tr("Как менялась гавань","How the harbour moved")}</summary>
      <p>${tr("По реконструкции исследователей, до начала персидского периода суда могли стоять в устье Наамана к югу от холма. Позже стоянка сместилась к западному склону. Керны и геофизические профили уточняют вероятное место на юго-западе.","Researchers place an anchorage at the mouth of the Na‘aman south of the mound until the early Persian period. It later shifted west. Sediment cores and geophysics point to the southwestern flank.")}</p>
      ${paperTag("akCoast")} ${paperTag("akGeo")}
      <p>${tr("В эллинистическое время порт обустроили у мыса нынешнего Старого города. Здесь сохранилась сама кладка причала. Даты перемещения гавани и переселения горожан могли различаться.","In the Hellenistic period a built harbour took shape at the promontory of the present Old City. The quay masonry survives here. The shift in harbour use and the movement of the population may have occurred at different times.")}</p>
      ${paperTag("akQuay")} ${paperTag("akDig")}</details>`;
  }
  function record(p,i){
    const visit=p.accessKind==="telPark"?tr("Национальный парк","National park"):p.accessKind==="mound"?tr("Тропа","Trail"):p.accessKind==="sea"?tr("Под водой","Underwater"):tr("По плану","Plans only");
    const items=p.evidence.map(note=>{
      const title={reported:tr("По источнику","Reported"),interpretation:tr("Интерпретация","Interpretation"),uncertain:tr("Что неизвестно","Uncertainty")};
      return `<div class="ak-claim"><b>${title[note.kind]}</b><p>${esc(note[lang])}</p>${note.sources.map(paperTag).join(" ")}</div>`;
    }).join("");
    const mentioned=p.references.map(([k])=>k).filter(k=>papers.includes(k)&&!p.evidence.some(note=>note.sources.includes(k)));
    const figures=p.figures.map(f=>ext(f.url,tr("Рис. ","Fig. ")+f.n+" · "+f[lang])).join("");
    return `<details class="ak-record" id="${p.id}">
      <summary><span class="ak-index">${num(i)}</span><span class="ak-label"><span class="ak-where">${esc(p.name[lang].split(" · ")[0])} · ${visit}</span>
      <span class="ak-title">${esc(p.heading[lang])}</span><span class="ak-when">${esc(p.periodText[lang])}</span></span><span class="ak-expand" aria-hidden="true"></span></summary>
      <div class="ak-inside">
        <p class="ak-lead">${esc(p.desc[lang])}</p><p>${esc(p.detail[lang])}</p>
        <div class="ak-locator"><strong>${esc(p.locator.number)}</strong><span>ITM · ${p.locator.grid.join(" / ")}</span>
          <a href="${esc(local("sites.html#site="+p.id))}">${tr("На карте","View on map")} →</a></div>
        <h3>${p.accessKind==="telPark"?tr("План и координаты","Plan and coordinates"):tr("Иллюстрации из отчёта IAA","Figures from the IAA report")}</h3><div class="ak-figures">${p.accessKind==="telPark"?ext(sources.bsPlan.url+"#page=2",tr("Маршрут и план · PDF","Visitor route and plan · PDF"))+paperTag("bsWorld"):figures}</div>
        ${items}
        ${mentioned.length?`<div class="ak-claim"><b>${tr("Для сравнения","For comparison")}</b> ${mentioned.map(paperTag).join(" ")}</div>`:""}
      </div></details>`;
  }
  function bibliography(){
    const kinds={book:tr("Сборник отчётов","Edited volume"),report:tr("Итоговый отчёт","Final report"),preliminary:tr("Предварительный отчёт","Preliminary report"),archive:tr("Архив","Archive"),study:tr("Исследование","Study")};
    return papers.map(k=>{
      const s=sources[k], links=places.flatMap((p,i)=>p.references.some(([key])=>key===k)
        ?[`<a class="ak-cite" href="#${p.id}">${num(i)} · ${esc(p.name[lang].split(" · ")[0])}</a>`]:[]);
      const doi=s.doi?"https://doi.org/"+s.doi:"";
      return `<article class="ak-paper" id="${ref(k)}" tabindex="-1">
        <div class="ak-where">${sequence(k)} · ${kinds[s.category]}</div><h3>${esc(s.title[lang])}</h3>
        <p class="ak-byline">${esc(s.authors.map(a=>a.split(", ").reverse().join(" ")).join(" · "))}</p>
        <p class="ak-citation">${esc(s.imprint)}</p>
        ${doi?`<div class="ak-doi">${ext(doi,"DOI "+s.doi)}</div>`:""}
        <p>${esc(s.read[lang])}</p>
        ${s.figures?`<div class="ak-figures">${s.figures.map(f=>ext(f.url,tr("Рис. ","Fig. ")+f.n+" · "+f[lang])).join("")}</div>`:""}
        <div class="ak-backlinks">${links.join(" ")}</div>
        <div class="ak-actions">${ext(s.url,tr("Открыть источник","Open source"))}
          <button type="button" data-cite="${k}">${tr("Копировать ссылку и описание","Copy citation and link")}</button></div>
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
    if(site)el(h).open=true;
    if(scroll && (paper||site||h==="places"||library))el(h).scrollIntoView({block:"start"});
  }
  function render(){
    const historyOpen=document.querySelector(".ak-history")?.open;
    const opened=[...document.querySelectorAll(".ak-record[open]")].map(d=>d.id);
    lang=VRNav.getLang();
    document.documentElement.lang=lang;
    const city=south?tr("Беэр-Шева","Beersheba"):tr("Акко","Akko");
    document.title=city+tr(" · Археологический атлас Израиля"," · Archaeological atlas of Israel");
    for(const [node,ru] of copy)node.textContent=lang==="ru"?ru:node.dataset.en;
    for(const [node,url] of linkCopy)node.href=local(url);
    const print=el("ak-print");
    print.title=tr("Печатать коллекцию с библиографией","Print collection and bibliography");
    print.setAttribute("aria-label",print.title);
    el("ak-trail").href=(south?sources.bsPark:sources.akWalk).url;
    el("n-sites").textContent=places.length;
    el("n-papers").textContent=papers.length;
    el("ak-plan").innerHTML=diagram();
    el("ak-cards").innerHTML=story()+places.map(record).join("");
    el("ak-biblio").innerHTML=bibliography();
    if(historyOpen)document.querySelector(".ak-history").open=true;
    for(const id of opened)el(id).open=true;
    navigate(true);
  }
  el("ak-biblio").addEventListener("click",async e=>{
    const b=e.target.closest("button[data-cite]");
    if(!b)return;
    const text=cite(sources[b.dataset.cite]),box=b.closest("article").querySelector(".ak-status");
    try{
      await navigator.clipboard.writeText(text);
      box.textContent=tr("Библиографическая запись скопирована","Citation copied");
    }catch{
      const input=document.createElement("textarea");
      input.readOnly=true;input.value=text;
      input.setAttribute("aria-label",tr("Выделенная запись для копирования","Selected citation to copy"));
      box.replaceChildren(input);input.focus();input.select();
    }
  });
  el("ak-ris").href="data:application/x-research-info-systems;charset=utf-8,"+encodeURIComponent(ris());
  let closed=[];
  window.addEventListener("beforeprint",()=>{
    closed=[...document.querySelectorAll(".ak-record:not([open]),.ak-history:not([open])")];
    for(const d of closed)d.open=true;
  });
  window.addEventListener("afterprint",()=>{for(const d of closed)d.open=false});
  el("ak-print").onclick=()=>window.print();
  window.addEventListener("vr:langchange",render);
  window.addEventListener("hashchange",()=>navigate(true));
  el("collection").addEventListener("click",event=>{
    const a=event.target.closest('a[href^="#"]');
    if(a && a.hash===location.hash)navigate(true);
  });
  render();
  return {ris};
})();
