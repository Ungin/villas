// VILLAE ROMANAE — sites map. Archaeological sites of Israel,
// colored by their headline era (mainPeriod) and filterable by period.
// Depends on periods.js (PERIODS, PERIOD_BY_ID, PERIOD_COLOR, PERIOD_INDEX)
// and sites-data.js (ARCH_SITES). Language is synced via nav.js (vr:langchange).
"use strict";

/* ---------- i18n ---------- */
const I18N = {
  ru: {
    visit:"Для поездки", editor:"По значимости", byVisit:"Сначала доступные", byEra:"По эпохе", byName:"По алфавиту",
    access:"Доступ", level:"Значимость · выбор редакции", type:"Тип объекта", any:"Все",
    guideNote:"По описаниям в атласе. Перед поездкой проверьте условия входа.",
    heading: "Археология Израиля",
    subtitle: "От каменного века до 1000 года н. э.",
    catalog: "Поиск", toMap: "К карте", reset: "Сбросить", refine: "Фильтры",
    searchPh: "Город или находка",
    westBank: "включая Западный берег",
    unescoFilter: "только ЮНЕСКО ★",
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
    visit:"Places to visit", editor:"By significance", byVisit:"Easiest to visit", byEra:"By era", byName:"By name",
    access:"Access", level:"Significance · editor’s picks", type:"Site type", any:"All",
    guideNote:"Based on catalogue descriptions. Check admission before visiting.",
    heading: "Archaeology of Israel",
    subtitle: "From the Stone Age through 1000 CE",
    catalog: "Search", toMap: "Map", reset: "Reset", refine: "Filters",
    searchPh: "Town or find",
    westBank: "include the West Bank",
    unescoFilter: "UNESCO only ★",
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
  lang: (window.VRNav ? VRNav.getLang() : localStorage.getItem("vr_lang")) || "ru",
  q: "",
  guide: ILGuide.defaults(),
  areaHash: "", // Return to the area link after closing a card.
  westBank: true,
  unescoOnly: false,
  eras: new Set(PERIODS.map(p => p.id)), // all on by default
  selectedId: null
};
let pendingSelect = null;

const t = () => I18N[state.lang];

/* ---------- map ---------- */
const map = L.map("map", { zoomControl: true, worldCopyJump: false });

const renderBasemapControl = ILMap.basemaps(map,ARCH_SITES,t);

/* ---------- markers ---------- */
const markers = {};
const markerLayer = L.layerGroup().addTo(map);

function makeMarker(site) {
  const m = L.circleMarker(site.coords, {
    radius: 8,
    fillColor: PERIOD_COLOR(site.mainPeriod),
    fillOpacity: 0.95,
    color: "#ffffff",
    weight: 2
  });
  // Popup bound once (content fn re-renders on open); selection follows Leaflet's open/close
  // events so marker taps toggle reliably on touch (iOS).
  m.bindPopup(() => popupHtml(site), { maxWidth: 340, minWidth: 288, autoPanPadding: [25, 25] });
  m.on("popupopen", () => onPopupOpen(site.id));
  m.on("popupclose", () => onPopupClose(site.id));
  return m;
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

for (const site of ARCH_SITES) markers[site.id] = makeMarker(site);
const atlas = ILMap.install({map, data:ARCH_SITES, markers, layer:markerLayer, state, arch:true,
  visible:visibleSites, refresh:applyLang, declutter:declutterLabels, select, reset:resetControls, renderList});

/* ---------- popup ---------- */
const esc = s => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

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
  const entry=ILGuide.entry(site);
  const meta=`<div class="il-access ${entry.access}">${esc(ILGuide.name("access",entry.access,lang))} · ${esc(ILGuide.name("level",entry.level,lang))}</div>
    <div class="popup-period">${esc(site.periodText[lang])}</div>
    <div class="popup-eras">${eraChipsHtml(site)}</div>
    <p class="popup-viewnote">${esc(site.highlight[lang])}</p>`;
  return ILCards.card(site,lang,true,t(),meta,atlas.isResearch());
}

/* ---------- selection ---------- */
function highlightMarker(id, on) {
  const m = markers[id];
  if (!m) return;
  m.setStyle(on ? { color: GOLD, weight: 3.5, radius: 10 } : { color: "#ffffff", weight: 2, radius: 8 });
  if (on) m.bringToFront();
}

function onPopupOpen(id) {
  if (state.selectedId && state.selectedId !== id) {
    highlightMarker(state.selectedId, false);
    document.querySelectorAll(".site-card.selected").forEach(el => {el.classList.remove("selected");el.setAttribute("aria-pressed","false")});
  }
  state.selectedId = id;
  highlightMarker(id, true);
  const card = document.querySelector(`.site-card[data-id="${id}"]`);
  if (card) {
    card.classList.add("selected");
    card.setAttribute("aria-pressed","true");
    if (window.innerWidth>880) card.scrollIntoView({block:"nearest"});
  }
  history.replaceState(null, "", "#site=" + id);
  if (window.innerWidth <= 880) document.getElementById("sidebar").classList.remove("open");
  atlas.attach(id);
}

function onPopupClose(id) {
  if (state.selectedId !== id) return;
  highlightMarker(id, false);
  document.querySelectorAll(`.site-card[data-id="${id}"]`).forEach(el => {el.classList.remove("selected");el.setAttribute("aria-pressed","false")});
  state.selectedId = null;
  atlas.sync();
  history.replaceState(null, "", location.pathname + location.search + (state.areaHash || (state.guide.access==="visit"?"#visit":"")));
}

// Programmatic open from a list card / deep-link. Marker taps open via Leaflet's own toggle.
function select(id, { pan = true } = {}) {
  atlas.open(id,pan);
}

/* ---------- filtering ---------- */
function visibleSites(except) {
  const q = state.q.trim().toLowerCase();
  return ARCH_SITES.filter(s => {
    if (!s.periods.some(p => state.eras.has(p))) return false;
    if (!state.westBank && s.region === "west_bank") return false;
    if (state.unescoOnly && !s.unesco) return false;
    if (q && !IL.matches(s,q)) return false;
    return ILGuide.accepts(s,state.guide,except);
  });
}

function applyFilters() {
  const vis = visibleSites();
  atlas.redraw(vis);
  updateGuide(vis.length);
  renderList(vis);
}

/* ---------- list ---------- */
function renderList(vis) {
  const list = document.getElementById("site-list");
  const area=state.areaHash.slice(1);
  const nearby=s=>area && IL.inZone(s,area);
  const count=document.getElementById("count");
  count.textContent=t().shown(vis.length,ARCH_SITES.length);
  if(area==="netanya"){
    const n=vis.filter(nearby).length;
    count.textContent=state.lang==="ru" ? `Нетания · ${n}   /   Весь атлас · ${vis.length}` : `Netanya · ${n}   /   Full atlas · ${vis.length}`;
  }
  list.innerHTML = "";

  if (!vis.length) {
    list.innerHTML = `<div class="list-empty">${t().empty}</div>`;
    return;
  }

  const city = state.guide.order==="editor" && (state.areaHash === "#netanya" || vis.every(s=>ILExplore.stories.has(s.id)));
  const rank = s => city && ILExplore.stories.has(s.id) ? ILExplore.ids.indexOf(s.id) : Infinity;
  const sorted = [...vis].sort((a, b) =>
    (area && state.guide.order==="editor" && Number(nearby(b))-Number(nearby(a))) ||
    rank(a) - rank(b) ||
    ILGuide.priority(a,state.guide.order) - ILGuide.priority(b,state.guide.order) ||
    a.name[state.lang].localeCompare(b.name[state.lang], state.lang)
  );

  const items = document.createDocumentFragment();
  for (const site of sorted) {
    const card = document.createElement("button");
    card.type = "button";
    card.setAttribute("aria-pressed",String(site.id === state.selectedId));
    card.className = "site-card" + (site.id === state.selectedId ? " selected" : "");
    card.dataset.id = site.id;

    const meta = [
      PERIOD_BY_ID[site.mainPeriod].name[state.lang],
      ILGuide.name("access",ILGuide.entry(site).access,state.lang),
      site.region === "west_bank" ? t().westBankBadge : ""
    ].filter(Boolean).join(" · ");

    const teaser = site.id==="netanya-mosaic" ? site.highlight[state.lang] : ILExplore.stories.get(site.id)?.[state.lang==="ru"?0:1] || site.highlight[state.lang];
    card.innerHTML = `<span class="card-dot" style="background:${PERIOD_COLOR(site.mainPeriod)}"></span>
      <span class="card-body">
        <span class="card-meta">${esc(meta)}</span>
        <span class="card-name">${esc(site.name[state.lang])}</span>
        <span class="card-teaser">${esc(teaser)}</span>
      </span>
      ${site.unesco ? '<span class="card-stars" title="UNESCO" style="color:var(--gold-bright)">★</span>' : ""}`;

    card.onclick = () => select(site.id);
    items.appendChild(card);
  }
  list.append(items);
}

// Filter counts ignore only their own group, so the alternatives remain comparable.
function changeGuide(key,value){
  map.closePopup();
  state.guide[key]=value;
  if(location.hash==="#visit" && state.guide.access!=="visit")
    history.replaceState(null,"",location.pathname+location.search);
  applyFilters();
  const rows=visibleSites();
  const nearby=state.areaHash && rows.filter(s=>IL.inZone(s,state.areaHash.slice(1)));
  atlas.frame((nearby?.length?nearby:rows).map(s=>s.coords));
}
function renderGuide(){
  const wrap=document.getElementById("guide-filters");
  wrap.replaceChildren();
  for(const [key,labels] of Object.entries(ILGuide.labels)){
    const group=document.createElement("fieldset");
    group.dataset.filter=key;
    group.innerHTML=`<legend>${esc(t()[key])}</legend>`;
    for(const value of ["",...Object.keys(labels)]){
      const b=document.createElement("button");
      b.type="button";b.dataset.value=value;
      b.textContent=value?ILGuide.name(key,value,state.lang):t().any;
      b.appendChild(document.createElement("small"));
      b.onclick=()=>changeGuide(key,state.guide[key]===value?"":value);
      group.append(b);
    }
    wrap.append(group);
    if(key==="access"){
      const note=document.createElement("p");note.textContent=t().guideNote;wrap.append(note);
    }
  }
}
function updateGuide(count){
  const label=state.guide.access==="visit"?t().visit+" · "+count:t().visit;
  document.getElementById("trip-toggle").textContent=label;
  document.getElementById("order").value=state.guide.order;
  for(const b of document.querySelectorAll("[data-visit]"))
    b.setAttribute("aria-pressed",String(state.guide.access==="visit"));
  for(const group of document.querySelectorAll("[data-filter]")){
    const key=group.dataset.filter;
    const rows=visibleSites(key);
    for(const b of group.querySelectorAll("button")){
      const value=b.dataset.value;
      b.setAttribute("aria-pressed",String(value===state.guide[key]));
      const test={...state.guide,[key]:value};
      b.querySelector("small").textContent=rows.filter(s=>ILGuide.accepts(s,test)).length;
    }
  }
}
document.querySelectorAll("[data-visit]").forEach(b=>{
  b.onclick=()=>changeGuide("access",state.guide.access==="visit"?"":"visit");
});
document.getElementById("order").onchange=e=>{
  state.guide.order=e.target.value;
  renderList(visibleSites());
  document.getElementById("site-list").scrollTop=0;
};

/* ---------- period filter (also the legend) ---------- */
const periodCounts = new Map(PERIODS.map(p=>[p.id,ARCH_SITES.filter(s=>s.periods.includes(p.id)).length]));
function renderPeriodFilter() {
  const wrap = document.getElementById("period-filter");
  wrap.innerHTML = "";
  for (const p of PERIODS) {
    const count = periodCounts.get(p.id);
    const on = state.eras.has(p.id);
    const row = document.createElement("button");
    row.className = "pf-row" + (on ? "" : " off");
    row.dataset.id = p.id;
    row.setAttribute("aria-pressed",String(on));
    row.style.setProperty("--d", p.color);
    row.innerHTML =
      `<span class="pf-dot" style="background:${p.color}"></span>` +
      `<span class="pf-name">${esc(p.name[state.lang])}</span>` +
      `<span class="pf-count">${count}</span>`;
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

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const v = L8[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  document.getElementById("search").placeholder = L8.searchPh;

  ILMap.bindTooltips(ARCH_SITES,markers,state.lang);
  renderBasemapControl();
  renderGuide();
  renderPeriodFilter();
  applyFilters();

  if (state.selectedId) {
    const site = ARCH_SITES.find(s => s.id === state.selectedId);
    const m = markers[state.selectedId];
    if (site && m && m.getPopup() && m.getPopup().isOpen()) {
      m.getPopup().setContent(() => popupHtml(site));
      atlas.attach(site.id);
    }
  }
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

function resetControls() {
  state.guide=ILGuide.defaults();
  if(location.hash==="#visit")history.replaceState(null,"",location.pathname+location.search);
  state.q = document.getElementById("search").value = "";
  state.westBank = document.getElementById("f-wb").checked = true;
  state.unescoOnly = document.getElementById("f-unesco").checked = false;
  state.eras = new Set(PERIODS.map(p=>p.id));
  renderPeriodFilter();
  applyFilters();
}

window.addEventListener("vr:langchange", e => { state.lang = e.detail.lang; applyLang(); });

/* ---------- hash deep-link ---------- */
function parseHash() {
  const h = IL.hash(location.hash);
  if (!h) return;
  if(h==="visit"){state.guide.access="visit";return}
  if (h.startsWith("period=")) {
    const id = h.slice(7);
    if (PERIOD_BY_ID[id]) state.eras = new Set([id]);
  } else if (h.startsWith("site=")) {
    const id = h.slice(5);
    if (ARCH_SITES.some(s => s.id === id)) pendingSelect = id;
  } else if (ARCH_SITES.some(s => s.id === h)) {
    pendingSelect = h;
  }
}

/* ---------- init ---------- */
parseHash();
applyLang();

const area = IL.hash(location.hash);
if (Object.hasOwn(IL.zones,area)) {
  atlas.focus(area);
} else if (pendingSelect) {
  setTimeout(() => select(pendingSelect), 350);
} else {
  atlas.frame(visibleSites().map(s=>s.coords));
}
