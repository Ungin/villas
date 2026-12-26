// VILLAE ROMANAE — sites map. Archaeological sites of Israel,
// colored by their headline era (mainPeriod) and filterable by period.
// Depends on periods.js (PERIODS, PERIOD_BY_ID, PERIOD_COLOR, PERIOD_INDEX)
// and sites-data.js (ARCH_SITES). Language is synced via nav.js (vr:langchange).
"use strict";

/* ---------- i18n ---------- */
const I18N = {
  he: {
    copyResults:"העתקת קישור לתוצאות", country:"כל ישראל", retry:"ניסיון חוזר", noMap:"המפה אינה זמינה. אפשר להמשיך בחיפוש ובעיון בכרטיסים.",
    catalog:"חיפוש", toMap:"למפה", reset:"איפוס", refine:"מסננים",
    westBank:"כולל הגדה המערבית", westBankBadge:"הגדה המערבית", unescoBadge:"אונסק״ו",
    shown:(n,total)=>`מוצגות ${n} מתוך ${total} רשומות`,
    empty:"לא נמצאו תוצאות. אפשר לשנות את החיפוש או לאפס את המסננים.",
    basemaps:{topo:"תבליט", sat:"לוויין", light:"בהירה"},
    wbWarnTitle:"שימו לב · הגדה המערבית",
    wbWarnText:"הכניסה לשטח A מסוכנת. לפני הנסיעה יש לבדוק את מגבלות הכניסה ואת תוקף הביטוח לרכב שכור.",
    heading:"ארכאולוגיה בישראל", subtitle:"מתקופת האבן עד שנת 1000 לספירה, כולל",
    visit:"אתרים לביקור", editor:"לפי חשיבות", byVisit:"לפי נגישות לביקור", byEra:"לפי תקופה", byName:"לפי שם",
    searchPh:"מקום, ממצא, מספר רישיון או DOI", unescoFilter:"אונסק״ו, כולל הרשימה הטנטטיבית",
    erasLabel:"תקופות", allEras:"הכול", clearEras:"ניקוי הבחירה",
    sources:"מקורות מידע · רשות העתיקות, ויקיפדיה, Vici, HMDB, רשות הטבע והגנים ואונסק״ו. מפה · Esri"
  },
  ru: {
    copyResults:"Ссылка на подборку", country:"Весь Израиль", retry:"Повторить", noMap:"Карта недоступна. Поиск и карточки работают.",
    visit:"Для поездки", editor:"По значимости", byVisit:"Сначала доступные", byEra:"По эпохе", byName:"По алфавиту",
    heading: "Археология Израиля",
    subtitle: "От каменного века до 1000 года н. э.",
    catalog: "Поиск", toMap: "К карте", reset: "Сбросить", refine: "Фильтры",
    searchPh: "Город, находка, A-8215 или DOI",
    westBank: "включая Западный берег",
    unescoFilter: "ЮНЕСКО, включая предварительный список",
    erasLabel: "Эпохи",
    allEras: "Все",
    clearEras: "Снять все",
    shown: (n, total) => `Показано ${n} из ${total}`,
    empty: "Ничего не нашлось. Измените запрос или сбросьте фильтры.",
    sources: "Данные: IAA · Wikipedia · Vici · HMDB · Israel Nature & Parks Authority · UNESCO. Карта: Esri.",
    basemaps: { topo: "Рельеф", sat: "Спутник", light: "Светлая" },
    westBankBadge: "Западный берег",
    unescoBadge: "ЮНЕСКО",
    wbWarnTitle: "⚠️ ВНИМАНИЕ: ЗАПАДНЫЙ БЕРЕГ",
    wbWarnText: "Страховка проката тут не действует, а въезд в зону A опасен."
  },
  en: {
    copyResults:"Copy results link", country:"All Israel", retry:"Retry", noMap:"Map unavailable. Search and records are still available.",
    visit:"Places to visit", editor:"By significance", byVisit:"Easiest to visit", byEra:"By era", byName:"By name",
    heading: "Archaeology of Israel",
    subtitle: "From the Stone Age through 1000 CE",
    catalog: "Search", toMap: "Map", reset: "Reset", refine: "Filters",
    searchPh: "Place, find, permit or DOI",
    westBank: "include the West Bank",
    unescoFilter: "UNESCO incl. tentative listings",
    erasLabel: "Eras",
    allEras: "All",
    clearEras: "Clear",
    shown: (n, total) => `Showing ${n} of ${total}`,
    empty: "No results. Try a different search or reset the filters.",
    sources: "Data: IAA · Wikipedia · Vici · HMDB · Israel Nature & Parks Authority · UNESCO. Map: Esri.",
    basemaps: { topo: "Terrain", sat: "Satellite", light: "Light" },
    westBankBadge: "West Bank",
    unescoBadge: "UNESCO",
    wbWarnTitle: "⚠️ WARNING: WEST BANK",
    wbWarnText: "Rental-car insurance is void here, and entering Area A is dangerous."
  }
};

const GOLD = "#c9a227";

/* ---------- state ---------- */
const state = {
  lang: window.VRNav?.getLang() || "ru",
  area:"",
  q: "",
  guide: ILGuide.defaults(),
  areaHash: "", // Return to the area link after closing a card.
  westBank: true,
  unescoOnly: false,
  eras: new Set(PERIODS.map(p => p.id)), // all on by default
  selectedId: null
};


const t = () => I18N[state.lang];

const searchRows=ILBrowse.search(ARCH_SITES,s=>ILGuide.entry(s).type.map(k=>ILGuide.name("type",k,"he")).join(" "));
const writeList=ILBrowse.list();

/* ---------- map ---------- */
// An incomplete catalogue must never be reported as a smaller valid one.
if(typeof IL==="undefined"||typeof ILGuide==="undefined"||typeof ILCards==="undefined"||
   typeof ILRecords==="undefined"||typeof ILExplore==="undefined"||typeof ILMap==="undefined"||
   !window.VRNav)throw new Error("Atlas dependencies missing");
const map = window.L ? L.map("map", { zoomControl: true, worldCopyJump: false }) : null;

const renderBasemapControl = map && ILMap.basemaps(map,ARCH_SITES,t);

/* ---------- markers ---------- */
const markerLayer = map && L.layerGroup().addTo(map);

function makeMarker(site) {
  return L.circleMarker(site.coords, {
    radius: 8,
    fillColor: PERIOD_COLOR(site.mainPeriod),
    fillOpacity: 0.95,
    color: "#ffffff",
    weight: 2
  });
}

// Permanent on-map labels for the major sites (arch map has no rating → curated priority).
const ARCH_LABEL_PRIO = {
  "netanya-mosaic": 5, "umm-khalid-roman-villa": 4, "ibreika-villa": 5, "bet-eliezer-pool": 4, "tel-poleg": 4, "tel-mikhmoret": 4, "tel-gador": 4,
  "caesarea-maritima": 5, "masada": 5, "tel-megiddo": 5, "beit-shean": 5, "city-of-david": 5,
  "tel-hazor": 4, "avdat": 4, "beit-guvrin-maresha": 4, "qumran": 4, "herodium": 4,
  "tel-dan": 4, "gamla": 4, "jerusalem-archaeological-park": 4, "tzippori": 4,
  "tel-lachish": 3, "banias": 3, "tel-beer-sheva": 3, "ashkelon": 3, "beit-shearim": 3,
  "sebastia-samaria": 3, "tel-gezer": 3, "mamshit": 3, "shivta": 3, "haluza": 3,
  "tel-arad": 3, "old-jaffa": 3, "apollonia-arsuf": 3, "ein-gedi": 3, "khirbet-qeiyafa": 3
};
function declutterLabels() {
  ILMap.labels(map,state.lang,ARCH_SITES,markers,markerLayer,state.selectedId,s=>ARCH_LABEL_PRIO[s.id] || 0);
}

const markers = map ? ILMap.markers(ARCH_SITES,makeMarker,popupHtml,onPopupOpen,onPopupClose,
  id=>route.before(id)) : Object.create(null);
const atlas = ILMap.install({map, data:ARCH_SITES, markers, layer:markerLayer, state, arch:true,
  visible:visibleSites, refresh:applyLang, declutter:declutterLabels, select, reset:resetControls, renderList,
  before:id=>route.before(id),changed:()=>route.save(),opened:onPopupOpen,closed:onPopupClose,content:popupHtml});
const route=ILBrowse.historyFor({arch:true,data:ARCH_SITES,state,map,atlas,refresh:applyLang,select,visible:visibleSites});

/* ---------- popup ---------- */
const esc = StrataCard.escape;

function eraChipsHtml(site) {
  // periods ordered chronologically
  const ordered = [...site.periods].sort((a, b) => PERIOD_INDEX[a] - PERIOD_INDEX[b]);
  return ordered.map(id => {
    const p = PERIOD_BY_ID[id];
    if (!p) return "";
    const main = id === site.mainPeriod ? " main-era" : "";
    return `<span class="era-chip${main}" style="background:${p.color}">${esc(p.name[state.lang])}</span>`;
  }).join("");
}

function popupHtml(site) {
  const lang=state.lang;
  const meta=item=>`<div class="il-access ${item.access.code}">${esc(ILGuide.accessLabel(site,lang))} · ${esc(ILGuide.name("level",item.classification.level,lang))}</div>
    ${StrataCard.period(item)}
    <div class="popup-eras">${eraChipsHtml(site)}</div>
    ${StrataCard.note(item.highlight)}`;
  return ILCards.card(site,lang,true,t(),meta,atlas.isResearch());
}

/* ---------- selection ---------- */
function highlightMarker(id, on) {
  const m = markers[id];
  if (!m) return;
  m.setStyle(on ? { color: GOLD, weight: 3.5, radius: 10 } : { color: "#ffffff", weight: 2, radius: 8 });
  if (on) m.bringToFront();
}

const selection = StrataMap.selection({
  state,
  highlight(id, on) {
    highlightMarker(id, on);
    const card = document.querySelector(`.site-card[data-id="${id}"]`);
    if (!card) return;
    card.classList.toggle("selected",on);
    card.setAttribute("aria-pressed",String(on));
    if (on && window.innerWidth>880) card.scrollIntoView({block:"nearest"});
  },
  opened(id) {
    if (window.innerWidth <= 880) document.getElementById("sidebar").classList.remove("open");
    atlas.attach(id);
    route.opened(id);
  },
  closed() {
    atlas.sync();
    route.closed();
  }
});

function onPopupOpen(id) { selection.opened(id); }
function onPopupClose(id) { selection.closed(id); }

function select(id, { pan = true } = {}) {
  atlas.open(id,pan);
}

/* ---------- filtering ---------- */
function visibleSites(except) {
  return ILBrowse.results(searchRows(state.q),state,except);
}

function applyFilters() {
  const vis = visibleSites();
  atlas.redraw(vis);
  updateGuide(vis.length);
  renderList(vis);
  ILBrowse.summary({state,route,atlas,arch:true,apply:applyLang});
  route.save();
}

/* ---------- list ---------- */
function renderList(vis) {
  const area=state.areaHash.slice(1);
  const nearby=s=>area && IL.inZone(s,area);
  const count=document.getElementById("count");
  count.textContent=t().shown(vis.length,ARCH_SITES.length);
  if(state.area){
    const n=ARCH_SITES.filter(s=>IL.inZone(s,state.area)).length;
    count.textContent=t().shown(vis.length,n);
  }else if(area){
    const n=vis.filter(nearby).length;
    count.textContent=IL.zones[area][state.lang].split(" · ")[0]+" · "+n+"   /   "+t().country+" · "+vis.length;
  }
  const city = state.guide.order==="editor" && (state.areaHash === "#netanya" || vis.every(s=>ILExplore.stories.has(s.id)));
  const rank = s => city && ILExplore.stories.has(s.id) ? ILExplore.ids.indexOf(s.id) : Infinity;
  const sorted = [...vis].sort((a, b) =>
    (area && state.guide.order==="editor" && Number(nearby(b))-Number(nearby(a))) ||
    rank(a) - rank(b) ||
    ILGuide.priority(a,state.guide.order) - ILGuide.priority(b,state.guide.order) ||
    a.name[state.lang].localeCompare(b.name[state.lang], state.lang)
  );

  const matched=state.eras.size===1?[...state.eras][0]:"";
  writeList(sorted,state.lang+matched,state.selectedId,site=>{
    const meta = [
      ILRecords.scopes[ILRecords.byId.get(site.id).scope][state.lang==="ru"?0:state.lang==="he"?2:1],
      state.lang!=="he" && matched && site.mainPeriod!==matched ? site.periodText[state.lang] : PERIOD_BY_ID[site.mainPeriod].name[state.lang],
      ILGuide.accessLabel(site,state.lang),
      site.region === "west_bank" ? t().westBankBadge : ""
    ].filter(Boolean).join(" · ");

    const why=matched && matched!==site.mainPeriod ? '<span class="era-match">'+
      (state.lang==="ru"?"Есть материалы эпохи":state.lang==="he"?"עדויות גם מן התקופה":"Includes evidence from")+' · '+esc(PERIOD_BY_ID[matched].name[state.lang])+'</span>':"";
    const heritage=ILCards.heritageLabel(site,state.lang,true);
    const teaser = state.lang==="he" ? ILHebrew.summary(site) : site.id==="netanya-mosaic" ? site.highlight[state.lang] : ILExplore.stories.get(site.id)?.[state.lang==="ru"?0:1] || site.highlight[state.lang];
    return `<span class="card-dot" style="background:${PERIOD_COLOR(site.mainPeriod)}"></span>
      <span class="card-body">
        <span class="card-name">${esc(site.name[state.lang])}</span>
        <span class="card-meta">${esc(meta)}</span>${why}
        <span class="card-teaser">${esc(teaser)}</span>
        ${heritage?'<span class="il-heritage">'+esc(heritage)+'</span>':""}
      </span>`;
  },select,emptyResults);
}

// A prefix is a suggestion, never evidence for a different permit.
function emptyResults(host){
  const prefix=state.q.trim().toUpperCase().match(/^([ABGS])[\s‐‑–—-]*(\d{1,3})$/);
  const elsewhere=state.area && visibleSites("area").length;
  if(prefix && !elsewhere){
    const start=prefix[1]+"-"+prefix[2];
    const numbers=new Set();
    for(const row of ILBrowse.results(ARCH_SITES,state)){
      const locator=IL.byId.get(row.id)?.locator?.number;
      for(const number of locator?.match(/[ABGS]-\d{2,5}/g)||[]){
        if(number.startsWith(start))numbers.add(number);
      }
    }
    if(numbers.size){
      const box=document.createElement("div");
      box.className="list-empty";
      box.textContent=state.lang==="ru"?"Уточните номер разрешения":state.lang==="he"?"יש להשלים את מספר הרישיון":"Complete the permit number";
      for(const number of [...numbers].sort()){
        const b=document.createElement("button");
        b.type="button";b.dataset.permit=number;b.textContent=number;
        b.onclick=()=>{state.q=number;applyLang();document.getElementById("search").focus()};
        box.append(b);
      }
      host.replaceChildren(box);
      return;
    }
  }
  ILBrowse.empty(host,t().empty,state,elsewhere,()=>{
    state.area="";state.areaHash="";
    applyFilters();atlas.frame(visibleSites().map(s=>s.coords));
  });
}

// Filter counts ignore only their own group, so the alternatives remain comparable.
function changeGuide(key,value){
  atlas.close();
  state.guide[key]=value;
  applyFilters();
}
function updateGuide(count){
  const label=state.guide.access==="visit"?t().visit+" · "+count:t().visit;
  document.getElementById("trip-toggle").textContent=label;
  document.getElementById("order").value=state.guide.order;
  for(const b of document.querySelectorAll("[data-visit]"))
    b.setAttribute("aria-pressed",String(state.guide.access==="visit"));
  ILGuide.counts(state.guide,visibleSites);
  const totals=new Map(PERIODS.map(p=>[p.id,0]));
  for(const s of visibleSites("eras"))for(const id of s.periods)totals.set(id,totals.get(id)+1);
  for(const row of document.querySelectorAll(".pf-row")){
    const n=String(totals.get(row.dataset.id)),el=row.querySelector(".pf-count");
    if(el.textContent!==n)el.textContent=n;
  }
  const suggestion=document.getElementById("suggest-topic");
  suggestion.hidden=!/^(?:פסיפס(?:ים)?|мозаик[аиу]?|mosaics?)$/iu.test(state.q.trim());
  if(!suggestion.hidden){
    const rows=ILBrowse.results(ARCH_SITES,{...state,guide:{...state.guide,type:"mosaic"}});
    const b=suggestion.querySelector("button");
    b.textContent=(state.lang==="ru"?"Выбрать тему «Мозаики»":state.lang==="he"?"סינון לפי פסיפסים":"Use the Mosaics topic")+" · "+rows.length;
    b.onclick=()=>{state.q="";state.guide.type="mosaic";applyLang()};
  }
}
document.querySelectorAll("[data-visit]").forEach(b=>{
  b.onclick=()=>changeGuide("access",state.guide.access==="visit"?"":"visit");
});
document.getElementById("order").onchange=e=>{
  state.guide.order=e.target.value;
  applyFilters();
  document.getElementById("site-list").scrollTop=0;
};

/* ---------- period filter (also the legend) ---------- */

function renderPeriodFilter() {
  const wrap = document.getElementById("period-filter");
  wrap.innerHTML = "";
  for (const p of PERIODS) {

    const on = state.eras.has(p.id);
    const row = document.createElement("button");
    row.className = "pf-row" + (on ? "" : " off");
    row.dataset.id = p.id;
    row.setAttribute("aria-pressed",String(on));
    row.style.setProperty("--d", p.color);
    row.innerHTML =
      `<span class="pf-dot" style="background:${p.color}"></span>` +
      `<span class="pf-name">${esc(p.name[state.lang])}</span>` +
      `<span class="pf-count"></span>`;
    row.onclick = () => {
      if (state.eras.has(p.id)) state.eras.delete(p.id);
      else state.eras.add(p.id);
      row.classList.toggle("off",!state.eras.has(p.id));
      row.setAttribute("aria-pressed",String(state.eras.has(p.id)));
      applyFilters();
    };
    wrap.appendChild(row);
  }
}

/* ---------- language ---------- */
function applyLang() {
  const L8 = t();
  document.documentElement.lang = state.lang;
  document.title=L8.heading+" · Villae Romanae";
  document.getElementById("search").value=state.q;
  document.getElementById("f-wb").checked=state.westBank;
  document.getElementById("f-unesco").checked=state.unescoOnly;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const v = L8[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  document.getElementById("search").placeholder = L8.searchPh;
  if(map)ILMap.bindTooltips(ARCH_SITES,markers,state.lang);
  renderBasemapControl?.();
  ILGuide.controls(state.lang,changeGuide);
  renderPeriodFilter();
  applyFilters();

  if(state.selectedId)atlas.translate(state.selectedId);
}

/* ---------- events ---------- */
document.getElementById("search").addEventListener("input", e => {
  state.q = e.target.value;
  applyFilters();
});

document.getElementById("f-wb").addEventListener("change", e => {
  state.westBank = e.target.checked;
  applyFilters();
});

document.getElementById("f-unesco").addEventListener("change", e => {
  state.unescoOnly = e.target.checked;
  applyFilters();
});

document.getElementById("pf-all").onclick = () => {
  state.eras = new Set(PERIODS.map(p => p.id));
  renderPeriodFilter();
  applyFilters();
};

document.getElementById("pf-none").onclick = () => {
  state.eras = new Set();
  renderPeriodFilter();
  applyFilters();
};

window.addEventListener("vr:langchange",e=>{state.lang=e.detail.lang;applyLang()});

function resetControls() {
  atlas.close();
  state.q="";
  state.westBank=true;
  state.unescoOnly=false;
  state.guide=ILGuide.defaults();
  state.eras=new Set(PERIODS.map(p=>p.id));
  applyLang();
}

document.getElementById("retry-map").onclick=()=>location.reload();
route.start();
