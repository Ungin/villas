// Shared timeline renderer for regional maps.
"use strict";

const TL_I18N = {
  ru: {
    cultures: "Народы и державы",
    sites: "Знаковые объекты",
    onMap: "Показать на карте",
    more: n => `ещё ${n} →`
  },
  en: {
    cultures: "Peoples & powers",
    sites: "Notable sites",
    onMap: "Show on map",
    more: n => `+${n} more →`
  }
};

const MAX_SITES = 8;

const esc = s => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const tlLang = () => (window.VRNav ? VRNav.getLang() : localStorage.getItem("vr_lang") || "ru");

function renderTimeline() {
  const lg = tlLang();
  const L = { ...TL_I18N[lg], ...ATLAS.timelineText?.[lg] };
  document.documentElement.lang = lg;

  document.getElementById("tl-title").textContent = L.title;
  document.getElementById("tl-intro").textContent = L.intro;
  document.getElementById("tl-note").textContent = L.note;

  const stream = document.getElementById("tl-stream");
  stream.innerHTML = "";

  for (const p of ATLAS.periods) {
    const sites = ATLAS.sites.filter(s => s.mainPeriod === p.id);
    const shown = sites.slice(0, MAX_SITES);
    const extra = sites.length - shown.length;

    const chips = (p.cultures?.[lg] || [])
      .map(c => `<span class="tl-chip">${esc(c)}</span>`).join("");

    const siteLinks = shown
      .map(s => `<a class="tl-site-link" href="${ATLAS.map}#site=${s.id}">${esc(s.name[lg])}</a>`)
      .join("");

    const moreLink = extra > 0
      ? `<a class="tl-site-link" href="${ATLAS.map}#period=${p.id}">${L.more(extra)}</a>`
      : "";

    const sitesRow = sites.length
      ? `<div class="tl-sites"><span class="tl-sites-label">${L.sites}:</span> ${siteLinks}${moreLink}</div>`
      : "";

    const art = document.createElement("article");
    art.className = "tl-period";
    art.id = "p-" + p.id;
    art.style.setProperty("--c", p.color);
    art.innerHTML = `
      <div class="tl-card">
        <div class="tl-dates">${esc(p.dateText[lg])}</div>
        <h2 class="tl-name">${esc(p.name[lg])}</h2>
        <div class="tl-cultures">${chips}</div>
        <p class="tl-blurb">${esc(p.blurb[lg])}</p>
        ${sitesRow}
        <a class="tl-map-btn" href="${ATLAS.map}#period=${p.id}">${L.onMap} →</a>
      </div>`;
    stream.appendChild(art);
    const feature = ATLAS.feature;
    if (feature?.after === p.id) stream.appendChild(buildFeature(lg, L, feature));
  }

  if (ATLAS.reading) {
    document.getElementById("reading-jump").textContent = L.reading;
    document.getElementById("reading").innerHTML =
      `<h2>${esc(L.reading)}</h2><ol>` + ATLAS.reading.map(([author, title, url]) =>
        `<li><span>${esc(author)}</span><a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)} ↗</a></li>`
      ).join("") + "</ol>";
  }
  if (!ATLAS.horizon) return;
  const h = document.getElementById("tl-horizon");
  h.innerHTML =
    `<h2>⚔️ ${esc(ATLAS.horizon.name[lg])}</h2>` +
    `<div class="tl-dates">${esc(ATLAS.horizon.dateText[lg])}</div>` +
    `<p>${esc(ATLAS.horizon.note[lg])}</p>`;
}

function buildFeature(lg, L, feature) {
  const copy = L[feature.copy];
  const byId = Object.fromEntries(ATLAS.sites.map(s => [s.id, s]));
  const links = feature.sites
    .filter(id => byId[id])
    .map(id => `<a class="tl-site-link" href="${ATLAS.map}#site=${id}">${esc(byId[id].name[lg])}</a>`)
    .join("");
  const art = document.createElement("article");
  art.className = "tl-period tl-" + feature.id;
  art.id = "p-" + feature.id;
  art.style.setProperty("--c", feature.color);
  art.innerHTML = `
      <div class="tl-card">
        <div class="tl-dates">${esc(copy.dates)}</div>
        <h2 class="tl-name">${esc(copy.name)}</h2>
        <div class="tl-sites"><span class="tl-sites-label">${esc(copy.sites)}:</span> ${links}</div>
        <p class="tl-blurb">${esc(copy.blurb)}</p>
        <a class="tl-map-btn" href="${ATLAS.map}#site=${feature.sites[0]}">${esc(L.onMap)} →</a>
      </div>`;
  return art;
}

renderTimeline();
window.addEventListener("vr:langchange", renderTimeline);
