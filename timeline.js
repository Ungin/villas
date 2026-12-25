// VILLAE ROMANAE — timeline page. Renders PERIODS (periods.js) as a vertical
// chronology and links each era to its sites on the map (sites-data.js).
"use strict";

const TL_I18N = {
  ru: {
    title: "Археология Израиля по эпохам",
    intro: "От палеолита до османской эпохи. В каждой эпохе собраны знаковые места. Карта покажет все памятники со следами этого периода.",
    note: "Шкала намеренно не линейная: каменный век длился сотни тысяч лет, а поздние эпохи — века. Будь масштаб честным, всё, кроме палеолита, схлопнулось бы в точку.",
    cultures: "Культуры и державы",
    sites: "Знаковые объекты",
    onMap: "Показать на карте",
  },
  en: {
    title: "Archaeology of Israel by period",
    intro: "From the Palaeolithic to the Ottoman period. Each period features selected sites. The map includes all places with evidence of that period.",
    note: "The scale is deliberately non-linear: the Stone Age lasted hundreds of thousands of years while later eras span centuries. An honest scale would collapse everything but the Paleolithic into a dot.",
    cultures: "Cultures & powers",
    sites: "Notable sites",
    onMap: "Show on map",
  }
};

const MAX_SITES = 8;

const esc = s => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const tlLang = () => (window.VRNav ? VRNav.getLang() : localStorage.getItem("vr_lang") || "ru");

function renderTimeline() {
  const lg = tlLang();
  const L = TL_I18N[lg];
  document.documentElement.lang = lg;

  document.getElementById("tl-title").textContent = L.title;
  document.getElementById("tl-intro").textContent = `${PERIODS[0].dateText[lg].split(" – ")[0]} — ${PERIODS[PERIODS.length-1].end}. ${L.intro}`;
  document.getElementById("tl-note").textContent = L.note;

  const stream = document.getElementById("tl-stream");
  stream.innerHTML = "";

  for (const p of PERIODS) {
    const sites = ARCH_SITES.filter(s => s.mainPeriod === p.id);
    const shown = sites.slice(0, MAX_SITES);
    const total = ARCH_SITES.filter(s => s.periods.includes(p.id)).length;

    const chips = (p.cultures[lg] || [])
      .map(c => `<span class="tl-chip">${esc(c)}</span>`).join("");

    const siteLinks = shown
      .map(s => `<a class="tl-site-link" href="sites.html#site=${s.id}">${esc(s.name[lg])}</a>`)
      .join("");

    const sitesRow = sites.length
      ? `<div class="tl-sites"><span class="tl-sites-label">${L.sites}:</span> ${siteLinks}</div>`
      : "";

    const art = document.createElement("article");
    art.className = "tl-period";
    art.id = "p-" + p.id;
    art.style.setProperty("--c", p.color);
    art.innerHTML = `
      <div class="tl-card">
        <div class="tl-dates">${esc(p.dateText[lg])}</div>
        <h2 class="tl-name">${esc(p.name[lg])}${p.name.he ? `<span class="tl-he" dir="rtl">${esc(p.name.he)}</span>` : ""}</h2>
        <div class="tl-cultures">${chips}</div>
        <p class="tl-blurb">${esc(p.blurb[lg])}</p>
        ${sitesRow}
        <a class="tl-map-btn" href="sites.html#period=${p.id}">${L.onMap} · ${total} →</a>
      </div>`;
    stream.appendChild(art);
  }

  const ru = lg === "ru";
  document.getElementById("tl-horizon").innerHTML =
    '<h2>'+(ru?"Побережье Шарона":"The Sharon coast")+'</h2>'+
    '<p>'+(ru?"Периоды после 1099 года пока представлены на участке от Аполлонии до Кесарии.":"Coverage after 1099 currently focuses on the coast from Apollonia to Caesarea.")+'</p>'+
    '<a class="tl-map-btn" href="sites.html#sharon">'+(ru?"Открыть карту Шарона":"Explore Sharon")+' →</a>';
}

renderTimeline();
window.addEventListener("vr:langchange", renderTimeline);
