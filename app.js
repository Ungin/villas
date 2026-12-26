/* ── VILLAE ROMANAE — map app ─────────────────────────────────── */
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
    heading:"וילות ונופים", subtitle:"וילות, ארמונות וערים לפי דירוג הנוף",
    searchPh:"עיר או וילה", villas:"וילות", palaces:"ארמונות", cities:"ערים", minView:"דירוג נוף מזערי",
    unescoOnly:"אונסק״ו, כולל הרשימה הטנטטיבית", viewLabel:"נוף",
    sources:"מקורות מידע · ויקיפדיה, Vici, HMDB, רשות הטבע והגנים, BibleWalks ו־Madain Project. מפה · Esri",
    subtypes:{villa:"וילה","probable-villa":"וילה ככל הנראה",manor:"אחוזה",mansion:"בית מידות",
      palace:"ארמון","fortress-palace":"ארמון מבוצר",city:"עיר",town:"עיירה"}
  },
  ru: {
    copyResults:"Ссылка на подборку", country:"Весь Израиль", retry:"Повторить", noMap:"Карта недоступна. Поиск и карточки работают.",
    heading: "Виллы и виды",
    subtitle: "Виллы, дворцы и города по красоте вида",
    catalog: "Поиск", toMap: "К карте", reset: "Сбросить", refine: "Фильтры",
    searchPh: "Город или вилла",
    villas: "Виллы",
    palaces: "Дворцы",
    cities: "Города",
    minView: "Вид от",
    westBank: "включая Западный берег",
    unescoOnly: "ЮНЕСКО, включая предварительный список",
    shown: (n, total) => `Показано ${n} из ${total}`,
    empty: "Ничего не нашлось. Измените запрос или сбросьте фильтры.",
    sources: "Данные: Wikipedia · Vici · HMDB · Israel Nature & Parks Authority · BibleWalks · Madain Project. Карта: Esri.",
    viewLabel: "Вид",
    basemaps: { topo: "Рельеф", sat: "Спутник", light: "Светлая" },
    westBankBadge: "Западный берег",
    unescoBadge: "ЮНЕСКО",
    wbWarnTitle: "⚠️ ВНИМАНИЕ: ЗАПАДНЫЙ БЕРЕГ",
    wbWarnText: "Страховка проката тут не действует, а въезд в зону A опасен.",
    subtypes: {
      "villa": "Вилла",
      "probable-villa": "Вероятная вилла",
      "manor": "Усадьба",
      "mansion": "Особняк",
      "palace": "Дворец",
      "fortress-palace": "Крепость-дворец",
      "city": "Город",
      "town": "Городок"
    }
  },
  en: {
    copyResults:"Copy results link", country:"All Israel", retry:"Retry", noMap:"Map unavailable. Search and records are still available.",
    heading: "Villas & views",
    subtitle: "Villas, palaces and cities ranked by view",
    catalog: "Search", toMap: "Map", reset: "Reset", refine: "Filters",
    searchPh: "Town or villa",
    villas: "Villas",
    palaces: "Palaces",
    cities: "Cities",
    minView: "View from",
    westBank: "include the West Bank",
    unescoOnly: "UNESCO incl. tentative listings",
    shown: (n, total) => `Showing ${n} of ${total}`,
    empty: "No results. Try a different search or reset the filters.",
    sources: "Data: Wikipedia · Vici · HMDB · Israel Nature & Parks Authority · BibleWalks · Madain Project. Map: Esri.",
    viewLabel: "View",
    basemaps: { topo: "Terrain", sat: "Satellite", light: "Light" },
    westBankBadge: "West Bank",
    unescoBadge: "UNESCO",
    wbWarnTitle: "⚠️ WARNING: WEST BANK",
    wbWarnText: "Rental-car insurance is void here, and entering Area A is dangerous.",
    subtypes: {
      "villa": "Villa",
      "probable-villa": "Probable villa",
      "manor": "Manor",
      "mansion": "Mansion",
      "palace": "Palace",
      "fortress-palace": "Fortress-palace",
      "city": "City",
      "town": "Town"
    }
  }
};

const RATING_COLORS = { null: "#657582", 1: "#d7191c", 2: "#f17c33", 3: "#f5c518", 4: "#77c25e", 5: "#1a9641" };
const GOLD = "#c9a227";

/* ---------- state ---------- */
const state = {
  lang: window.VRNav?.getLang() || "ru",
  shapes: { circle: true, square: true, diamond: true },
  minView: 0,
  westBank: true,
  unescoOnly: false,
  areaHash:"",
  q: "",
  selectedId: null
};

const t = () => I18N[state.lang];

const searchRows=ILBrowse.search(SITES,s=>[I18N.ru.subtypes[s.subtype],I18N.en.subtypes[s.subtype],I18N.he.subtypes[s.subtype]].join(" "));
const writeList=ILBrowse.list();
const filterVillas=StrataMap.filters({
  shape:(site,s)=>s.shapes[shapeOf(site)],
  view:(site,s)=>(site.view ?? 0)>=s.minView,
  territory:(site,s)=>s.westBank || site.region!=="west_bank",
  heritage:(site,s)=>!s.unescoOnly || site.unesco || site.unescoTentative
});

/* ---------- map ---------- */
// An incomplete catalogue must never be reported as a smaller valid one.
if(typeof IL==="undefined"||typeof ILGuide==="undefined"||typeof ILCards==="undefined"||
   typeof ILRecords==="undefined"||typeof ILExplore==="undefined"||typeof ILMap==="undefined"||
   !window.VRNav)throw new Error("Atlas dependencies missing");
const map = window.L ? L.map("map", { zoomControl: true, worldCopyJump: false }) : null;

const renderBasemapControl = map && ILMap.basemaps(map,SITES,t);

/* ---------- markers ---------- */
const markerLayer = map && L.layerGroup().addTo(map);

// circle = villa/manor/mansion · square = palace/fortress-palace · diamond = city
function shapeOf(site) {
  if (site.subtype === "palace" || site.subtype === "fortress-palace") return "square";
  if (site.type === "city") return "diamond";
  return "circle";
}

function makeMarker(site) {
  const color = RATING_COLORS[site.view];
  const shape = shapeOf(site);

  return L.marker(site.coords, {
    title:site.name[state.lang],
    icon: L.divIcon({
      className: "mk-icon",
      html: `<div class="mk-${shape}" style="background:${color}"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    })
  });
}

function declutterLabels() {
  ILMap.labels(map,state.lang,SITES,markers,markerLayer,state.selectedId,s=>s.view??0);
}

const markers = map ? ILMap.markers(SITES,makeMarker,popupHtml,onPopupOpen,onPopupClose,
  id=>route.before(id)) : Object.create(null);
const atlas = ILMap.install({map, data:SITES, markers, layer:markerLayer, state, arch:false,
  visible:visibleSites, refresh:applyLang, declutter:declutterLabels, select, reset:resetControls, renderList,
  before:id=>route.before(id),changed:()=>route.save(),opened:onPopupOpen,closed:onPopupClose,content:popupHtml});
const route=ILBrowse.historyFor({arch:false,data:SITES,state,map,atlas,refresh:applyLang,select,visible:visibleSites});

/* ---------- popup ---------- */
const esc = StrataCard.escape;

function starsHtml(view) {
  return `<span class="stars" style="color:${RATING_COLORS[view]}">${"★".repeat(view)}${"☆".repeat(5 - view)}</span>`;
}

function popupHtml(site) {
  const lang=state.lang;
  const meta=item=>`<span class="badge b-type">${esc(t().subtypes[item.classification.subtype])}</span>
    ${item.ratings.panorama==null?"":`<div class="popup-view">${t().viewLabel} · ${starsHtml(item.ratings.panorama)} ${item.ratings.panorama}/5</div>`}
    ${StrataCard.note(item.viewNote)}
    ${StrataCard.period(item)}`;
  return ILCards.card(site,lang,false,t(),meta,atlas.isResearch());
}

/* ---------- selection ---------- */
function highlightMarker(id, on) {
  const m = markers[id];
  if (m && m._icon) m._icon.classList.toggle("selected", on); // all villa markers are divIcons now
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
function visibleSites() {
  return filterVillas(searchRows(state.q),state);
}

function applyFilters() {
  const vis = visibleSites();
  atlas.redraw(vis);
  document.getElementById("count").textContent = t().shown(vis.length, SITES.length);
  renderList(vis);
  ILBrowse.summary({state,route,atlas,arch:false,apply:applyLang});
  route.save();
}

/* ---------- list ---------- */
function renderList(vis) {
  const sorted = [...vis].sort((a, b) =>
    (b.view ?? 0) - (a.view ?? 0) ||
    a.type.localeCompare(b.type) ||
    a.name[state.lang].localeCompare(b.name[state.lang], state.lang)
  );

  writeList(sorted,state.lang,state.selectedId,site=>{
    const dot = `<span class="card-dot ${shapeOf(site)}" style="background:${RATING_COLORS[site.view]}"></span>`;

    const meta = [
      t().subtypes[site.subtype],
      site.view==null?(state.lang==="ru"?"Вид без оценки":state.lang==="he"?"הנוף לא דורג":"View unrated"):"",
      ILCards.heritageLabel(site,state.lang,true),
      site.region === "west_bank" ? t().westBankBadge : ""
    ].filter(Boolean).join(" · ");

    return `${dot}
      <span class="card-body">
        <span class="card-name">${esc(site.name[state.lang])}</span>
        <span class="card-meta">${esc(meta)}</span>
      </span>
      <span class="card-stars">${site.view==null?"":site.view+" / 5"}</span>`;

  },select,host=>ILBrowse.empty(host,t().empty,state,0));
}

/* ---------- static UI ---------- */
function renderStarFilter() {
  const wrap = document.getElementById("star-filter");
  wrap.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const b = document.createElement("button");
    b.className = "star-btn" + (i <= state.minView ? " lit" : "");
    b.textContent = "★";
    b.title = `≥ ${i}`;
    b.setAttribute("aria-label",b.title);
    b.setAttribute("aria-pressed",String(i===state.minView));
    b.onclick = () => {
      state.minView = (state.minView === i) ? 0 : i;
      renderStarFilter();
      applyFilters();
    };
    wrap.appendChild(b);
  }
}

function applyLang() {
  const L8 = t();
  document.documentElement.lang = state.lang;
  document.title=L8.heading+" · Villae Romanae";
  document.getElementById("search").value=state.q;
  document.getElementById("f-wb").checked=state.westBank;
  document.getElementById("f-unesco").checked=state.unescoOnly;
  for(const [key,id] of [["circle","villa"],["square","palace"],["diamond","city"]])
    document.getElementById("f-"+id).checked=state.shapes[key];
  renderStarFilter();


  document.querySelectorAll("[data-i18n]").forEach(el => {
    const v = L8[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  document.getElementById("search").placeholder = L8.searchPh;

  if(map)ILMap.bindTooltips(SITES,markers,state.lang);
  renderBasemapControl?.();
  applyFilters();

  // refresh open popup in the new language
  if(state.selectedId)atlas.translate(state.selectedId);
}

/* ---------- events ---------- */
window.addEventListener("vr:langchange", e => { state.lang = e.detail.lang; applyLang(); });

document.getElementById("search").addEventListener("input", e => {
  state.q = e.target.value;
  applyFilters();
});

document.getElementById("f-villa").addEventListener("change", e => {
  state.shapes.circle = e.target.checked;
  applyFilters();
});

document.getElementById("f-palace").addEventListener("change", e => {
  state.shapes.square = e.target.checked;
  applyFilters();
});

document.getElementById("f-city").addEventListener("change", e => {
  state.shapes.diamond = e.target.checked;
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

function resetControls() {
  atlas.close();
  state.q="";
  state.westBank=true;
  state.unescoOnly=false;
  state.shapes={circle:true,square:true,diamond:true};
  state.minView=0;
  applyLang();
}

document.getElementById("retry-map").onclick=()=>location.reload();
route.start();
